import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import authConfig, { CREDENTIALS_FIELDS } from "@/auth.config";
import { EmailNotVerifiedError, RateLimitedError } from "@/lib/auth-errors";
import { isProUser } from "@/lib/db/plan";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, rateLimitKey } from "@/lib/rate-limit";
import { signInSchema } from "@/lib/validations/auth";
import { EMAIL_VERIFICATION_ENABLED } from "@/lib/verification";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  // Required with the split config (the proxy can't reach the database) and by the Credentials provider.
  session: { strategy: "jwt" },
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    // Re-reads the plan on every session check, so a plan change shows up without signing in again.
    async jwt({ token }) {
      if (!token.sub) return token;
      try {
        token.isPro = await isProUser(token.sub);
      } catch (error) {
        // Keep the last known plan rather than breaking every session check.
        console.error("Loading the user's plan failed", error);
      }
      return token;
    },
  },
  providers: [
    // Keep the shared providers (GitHub is passed as a factory function) but swap in the real Credentials.
    ...authConfig.providers.filter(
      (provider) => typeof provider === "function" || provider.id !== "credentials",
    ),
    Credentials({
      credentials: CREDENTIALS_FIELDS,
      async authorize(credentials, request) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        // Checked here (not only in the sign-in action) so direct callback requests are limited too.
        const key = rateLimitKey(getClientIp(request.headers), parsed.data.email);
        if (!(await rateLimit("login", key)).success) throw new RateLimitedError();

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, name: true, email: true, image: true, password: true, emailVerified: true },
        });
        if (!user?.password) return null;

        const valid = await verifyPassword(parsed.data.password, user.password);
        if (!valid) return null;
        // Checked after the password, so it doesn't reveal which emails are registered.
        if (EMAIL_VERIFICATION_ENABLED && !user.emailVerified) throw new EmailNotVerifiedError();

        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
  ],
});
