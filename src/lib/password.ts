import "server-only";

import bcrypt from "bcryptjs";

export const BCRYPT_ROUNDS = 12;

// Hashes a password for storage in `User.password`.
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

// Checks a password against a hash created by hashPassword.
export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
