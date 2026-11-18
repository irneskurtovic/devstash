import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value, "utf8").digest();

// Checks a password for the demo account against DEMO_ADMIN_PASSWORD (read on each call).
// Without the env var nobody can sign in as demo. Hashing first gives equal-length buffers,
// so timingSafeEqual doesn't leak the password's length.
export function verifyDemoAdminPassword(password: string): boolean {
  const expected = process.env.DEMO_ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(digest(password), digest(expected));
}
