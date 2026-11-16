import "server-only";

import { createHash, randomBytes } from "node:crypto";

// Password reset tokens share the VerificationToken table with email verification;
// this identifier prefix keeps the two kinds apart.
export const PASSWORD_RESET_PREFIX = "password-reset:";

export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

// Only a hash is stored, so a database leak doesn't expose usable links.
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
