import { beforeEach, describe, expect, it, vi } from "vitest";

const { userFindUnique, tokenFindUnique, tokenFindFirst, tokenDelete, transaction, sendPasswordResetEmail } =
  vi.hoisted(() => ({
    userFindUnique: vi.fn(),
    tokenFindUnique: vi.fn(),
    tokenFindFirst: vi.fn(),
    tokenDelete: vi.fn(),
    transaction: vi.fn(),
    sendPasswordResetEmail: vi.fn(),
  }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: userFindUnique, update: vi.fn() },
    verificationToken: {
      findUnique: tokenFindUnique,
      findFirst: tokenFindFirst,
      delete: tokenDelete,
      deleteMany: vi.fn(),
      create: vi.fn(),
    },
    $transaction: transaction,
  },
}));
vi.mock("@/lib/email", () => ({ getAppUrl: () => "http://localhost:3000", sendPasswordResetEmail }));
vi.mock("@/lib/password", () => ({ hashPassword: vi.fn(async () => "new-hash") }));

import { PASSWORD_RESET_PREFIX } from "@/lib/tokens";

import { getResetTokenStatus, requestPasswordReset, resetPassword } from "./password-reset";

const future = () => new Date(Date.now() + 60_000);

beforeEach(() => {
  vi.spyOn(console, "info").mockImplementation(() => {});
  transaction.mockResolvedValue([]);
  tokenFindFirst.mockResolvedValue(null);
});

describe("requestPasswordReset", () => {
  it("sends nothing for the demo account", async () => {
    await requestPasswordReset("demo@devstash.io");
    expect(userFindUnique).not.toHaveBeenCalled();
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it("sends a link to credentials users", async () => {
    userFindUnique.mockResolvedValue({ name: "User", password: "hash" });
    await requestPasswordReset("user@example.com");
    expect(sendPasswordResetEmail).toHaveBeenCalledWith("user@example.com", "User", expect.any(String));
  });
});

describe("demo reset tokens", () => {
  beforeEach(() => {
    tokenFindUnique.mockResolvedValue({
      identifier: `${PASSWORD_RESET_PREFIX}demo@devstash.io`,
      token: "hashed",
      expires: future(),
    });
  });

  it("are reported invalid", async () => {
    expect(await getResetTokenStatus("raw")).toBe("invalid");
  });

  it("can't reset the demo password", async () => {
    expect(await resetPassword("raw", "newpassword")).toBe("invalid");
    expect(transaction).not.toHaveBeenCalled();
  });
});

describe("other reset tokens", () => {
  it("reset the password", async () => {
    tokenFindUnique.mockResolvedValue({
      identifier: `${PASSWORD_RESET_PREFIX}user@example.com`,
      token: "hashed",
      expires: future(),
    });
    userFindUnique.mockResolvedValue({ id: "user_1", emailVerified: new Date() });
    expect(await resetPassword("raw", "newpassword")).toBe("reset");
    expect(transaction).toHaveBeenCalled();
  });
});
