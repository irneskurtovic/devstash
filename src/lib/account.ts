import "server-only";

import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { PASSWORD_RESET_PREFIX } from "@/lib/tokens";

const BCRYPT_ROUNDS = 12;

export type ChangePasswordResult = "changed" | "incorrect" | "no-password";

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<ChangePasswordResult> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, password: true } });
  if (!user?.password) return "no-password";

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return "incorrect";

  const password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  // Outstanding reset links were issued for the old password, so they're dropped too.
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { password } }),
    prisma.verificationToken.deleteMany({ where: { identifier: `${PASSWORD_RESET_PREFIX}${user.email}` } }),
  ]);
  return "changed";
}

// Deletes the user; accounts, items, collections, tags and custom types cascade.
// Verification and reset tokens are keyed by email, not user, so they're removed explicitly.
export async function deleteAccount(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) return;

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({
      where: { identifier: { in: [user.email, `${PASSWORD_RESET_PREFIX}${user.email}`] } },
    }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
}
