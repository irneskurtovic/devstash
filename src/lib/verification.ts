import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { getAppUrl, sendVerificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

// On unless explicitly "false", so a forgotten variable in production keeps verification on.
// Turn off while Resend has no verified domain (its test sender only delivers to the account owner).
export const EMAIL_VERIFICATION_ENABLED = process.env.EMAIL_VERIFICATION_ENABLED !== "false";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export type VerifyEmailResult = "verified" | "invalid" | "expired";

// Only a hash is stored, so a database leak doesn't expose usable links.
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

// Replaces any earlier token for this email (only the latest link works) and emails the new link.
export async function sendVerification(email: string, name: string | null): Promise<void> {
  const token = randomBytes(32).toString("base64url");

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
    prisma.verificationToken.create({
      data: { identifier: email, token: hashToken(token), expires: new Date(Date.now() + TOKEN_TTL_MS) },
    }),
  ]);

  const verifyUrl = `${getAppUrl()}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
  await sendVerificationEmail(email, name, verifyUrl);
}

// True when a link was sent in the last minute (tokens have no createdAt, so it's derived from `expires`).
export async function sentRecently(email: string): Promise<boolean> {
  const recent = await prisma.verificationToken.findFirst({
    where: { identifier: email, expires: { gt: new Date(Date.now() + TOKEN_TTL_MS - RESEND_COOLDOWN_MS) } },
    select: { token: true },
  });
  return recent !== null;
}

// Consumes the token (single use) and marks the user's email as verified.
export async function verifyEmailToken(token: string): Promise<VerifyEmailResult> {
  const record = await prisma.verificationToken.findUnique({ where: { token: hashToken(token) } });
  if (!record) return "invalid";

  await prisma.verificationToken.delete({ where: { token: record.token } }).catch(() => null);
  if (record.expires < new Date()) return "expired";

  const { count } = await prisma.user.updateMany({
    where: { email: record.identifier, emailVerified: null },
    data: { emailVerified: new Date() },
  });
  if (count === 0) {
    const user = await prisma.user.findUnique({ where: { email: record.identifier }, select: { id: true } });
    if (!user) return "invalid";
  }
  return "verified";
}
