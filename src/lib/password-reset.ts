import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { isDemoEmail } from "@/lib/demo-account";
import { getAppUrl, sendPasswordResetEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { generateToken, hashToken, PASSWORD_RESET_PREFIX } from "@/lib/tokens";

const TOKEN_TTL_MS = 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export type ResetTokenStatus = "valid" | "invalid" | "expired";
export type ResetPasswordResult = "reset" | "invalid" | "expired";

function resetIdentifier(email: string): string {
  return `${PASSWORD_RESET_PREFIX}${email}`;
}

// Looks up a reset token by its raw value; verification tokens and demo-account tokens never match.
async function findResetToken(token: string) {
  const record = await prisma.verificationToken.findUnique({ where: { token: hashToken(token) } });
  if (!record?.identifier.startsWith(PASSWORD_RESET_PREFIX)) return null;
  const email = record.identifier.slice(PASSWORD_RESET_PREFIX.length);
  if (isDemoEmail(email)) return null;
  return { ...record, email };
}

// Sends a reset link to credentials accounts only, at most once per cooldown.
// Silent for unknown, OAuth-only and demo emails so callers can respond identically either way.
export async function requestPasswordReset(email: string): Promise<void> {
  if (isDemoEmail(email)) return;
  const user = await prisma.user.findUnique({ where: { email }, select: { name: true, password: true } });
  if (!user?.password) return;

  const identifier = resetIdentifier(email);
  // Tokens have no createdAt, so "sent recently" is derived from `expires`.
  const recent = await prisma.verificationToken.findFirst({
    where: { identifier, expires: { gt: new Date(Date.now() + TOKEN_TTL_MS - RESEND_COOLDOWN_MS) } },
    select: { token: true },
  });
  if (recent) return;

  const token = generateToken();
  // Replaces any earlier reset token, so only the latest link works.
  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier } }),
    prisma.verificationToken.create({
      data: { identifier, token: hashToken(token), expires: new Date(Date.now() + TOKEN_TTL_MS) },
    }),
  ]);

  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  if (process.env.NODE_ENV !== "production") {
    // Resend's test sender only delivers to the account owner, so log the link for local testing.
    console.info(`[dev] Password reset link for ${email}: ${resetUrl}`);
  }
  try {
    await sendPasswordResetEmail(email, user.name, resetUrl);
  } catch (error) {
    // Not surfaced: an error only for registered emails would reveal which ones exist.
    console.error("Sending password reset email failed", error);
  }
}

// Read-only check so the reset page can show an error before the user types a password.
export async function getResetTokenStatus(token: string): Promise<ResetTokenStatus> {
  const record = await findResetToken(token);
  if (!record) return "invalid";
  return record.expires < new Date() ? "expired" : "valid";
}

// Consumes the token (single use) and sets the new password.
export async function resetPassword(token: string, password: string): Promise<ResetPasswordResult> {
  const record = await findResetToken(token);
  if (!record) return "invalid";
  if (record.expires < new Date()) {
    await prisma.verificationToken.delete({ where: { token: record.token } }).catch(() => null);
    return "expired";
  }

  const user = await prisma.user.findUnique({
    where: { email: record.email },
    select: { id: true, emailVerified: true },
  });
  if (!user) {
    await prisma.verificationToken.delete({ where: { token: record.token } }).catch(() => null);
    return "invalid";
  }

  const hashed = await hashPassword(password);
  // Deleting by token first means a concurrent second use fails the transaction instead of resetting twice.
  // Opening the link proves inbox access, so an unverified email becomes verified.
  try {
    await prisma.$transaction([
      prisma.verificationToken.delete({ where: { token: record.token } }),
      prisma.user.update({
        where: { id: user.id },
        data: { password: hashed, emailVerified: user.emailVerified ?? new Date() },
      }),
    ]);
  } catch (error) {
    // P2025: the token was already consumed by another request.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return "invalid";
    throw error;
  }
  return "reset";
}
