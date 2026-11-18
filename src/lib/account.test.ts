import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique, update, userDelete, tokenDeleteMany, transaction } = vi.hoisted(() => ({
  findUnique: vi.fn(),
  update: vi.fn(),
  userDelete: vi.fn(),
  tokenDeleteMany: vi.fn(),
  transaction: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique, update, delete: userDelete },
    verificationToken: { deleteMany: tokenDeleteMany },
    $transaction: transaction,
  },
}));
vi.mock("@/lib/password", () => ({
  hashPassword: vi.fn(async () => "new-hash"),
  verifyPassword: vi.fn(async () => true),
}));

import { changePassword, deleteAccount } from "./account";

beforeEach(() => {
  transaction.mockResolvedValue([]);
});

describe("changePassword", () => {
  it("refuses the demo account without touching the database", async () => {
    findUnique.mockResolvedValue({ email: "demo@devstash.io", password: "hash" });
    expect(await changePassword("demo_1", "old", "newpassword")).toBe("demo-account");
    expect(transaction).not.toHaveBeenCalled();
  });

  it("changes other users' passwords", async () => {
    findUnique.mockResolvedValue({ email: "user@example.com", password: "hash" });
    expect(await changePassword("user_1", "old", "newpassword")).toBe("changed");
    expect(transaction).toHaveBeenCalled();
  });
});

describe("deleteAccount", () => {
  it("refuses the demo account", async () => {
    findUnique.mockResolvedValue({ email: "demo@devstash.io" });
    expect(await deleteAccount("demo_1")).toBe("demo-account");
    expect(transaction).not.toHaveBeenCalled();
  });

  it("deletes other users", async () => {
    findUnique.mockResolvedValue({ email: "user@example.com" });
    expect(await deleteAccount("user_1")).toBe("deleted");
    expect(transaction).toHaveBeenCalled();
  });
});
