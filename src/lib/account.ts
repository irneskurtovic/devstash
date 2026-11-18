import "server-only";

import { isDemoEmail } from "@/lib/demo-account";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { PASSWORD_RESET_PREFIX } from "@/lib/tokens";

export type ChangePasswordResult = "changed" | "incorrect" | "no-password" | "demo-account";
export type DeleteAccountResult = "deleted" | "demo-account";

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<ChangePasswordResult> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, password: true } });
  // The demo password comes from DEMO_ADMIN_PASSWORD, not the database.
  if (user && isDemoEmail(user.email)) return "demo-account";
  if (!user?.password) return "no-password";

  const valid = await verifyPassword(currentPassword, user.password);
  if (!valid) return "incorrect";

  const password = await hashPassword(newPassword);
  // Outstanding reset links were issued for the old password, so they're dropped too.
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { password } }),
    prisma.verificationToken.deleteMany({ where: { identifier: `${PASSWORD_RESET_PREFIX}${user.email}` } }),
  ]);
  return "changed";
}

// Deletes the user; accounts, items, collections, tags and custom types cascade.
// Verification and reset tokens are keyed by email, not user, so they're removed explicitly.
// The demo account (the public showcase) is never deleted.
export async function deleteAccount(userId: string): Promise<DeleteAccountResult> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) return "deleted";
  if (isDemoEmail(user.email)) return "demo-account";

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({
      where: { identifier: { in: [user.email, `${PASSWORD_RESET_PREFIX}${user.email}`] } },
    }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
  return "deleted";
}
