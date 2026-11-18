import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";

// Sign-in form fields, shared with the real Credentials provider in `auth.ts`.
export const CREDENTIALS_FIELDS = {
  email: { label: "Email", type: "email" },
  password: { label: "Password", type: "password" },
} as const;

// Edge-compatible config shared by the proxy and `auth.ts`. No adapter or database access here.
// The Credentials provider is a placeholder; `auth.ts` replaces it with the real bcrypt check.
export default {
  providers: [
    GitHub,
    Credentials({
      credentials: CREDENTIALS_FIELDS,
      authorize: () => null,
    }),
  ],
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  callbacks: {
    session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
      }
      // Synced from the database by the jwt callback in `auth.ts` (the proxy keeps the cookie's value).
      session.user.isPro = token.isPro ?? false;
      return session;
    },
  },
} satisfies NextAuthConfig;
