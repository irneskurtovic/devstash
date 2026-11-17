import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";

import { BCRYPT_ROUNDS, hashPassword, verifyPassword } from "./password";

describe("hashPassword", () => {
  it("creates a bcrypt hash with the configured cost that verifies", async () => {
    const hash = await hashPassword("correct horse");
    expect(hash).not.toBe("correct horse");
    expect(bcrypt.getRounds(hash)).toBe(BCRYPT_ROUNDS);
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("wrong horse", hash)).toBe(false);
  });
});
