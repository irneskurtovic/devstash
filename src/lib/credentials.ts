import "server-only";

import { EmailNotVerifiedError } from "@/lib/auth-errors";
import { isDemoEmail } from "@/lib/demo-account";
import { verifyDemoAdminPassword } from "@/lib/demo-admin";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { EMAIL_VERIFICATION_ENABLED } from "@/lib/verification";

export interface CredentialsUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

// Email/password check behind the Credentials provider (input already validated, email lowercased).
// The demo account only accepts DEMO_ADMIN_PASSWORD; its stored hash, if any, is ignored.
export async function authorizeCredentials(email: string, password: string): Promise<CredentialsUser | null> {
  const demo = isDemoEmail(email);
  if (demo && !verifyDemoAdminPassword(password)) return null;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, image: true, password: true, emailVerified: true },
  });
  if (!user) return null;

  if (!demo) {
    if (!user.password) return null;
    if (!(await verifyPassword(password, user.password))) return null;
  }
  // Checked after the password, so it doesn't reveal which emails are registered.
  if (EMAIL_VERIFICATION_ENABLED && !user.emailVerified) throw new EmailNotVerifiedError();

  return { id: user.id, name: user.name, email: user.email, image: user.image };
}
