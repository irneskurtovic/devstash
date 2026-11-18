import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();
const updateMany = vi.fn();
vi.mock("@/lib/prisma", () => ({ prisma: { user: { findUnique, updateMany } } }));

const { isProUser, setUserPro } = await import("@/lib/db/plan");

beforeEach(() => {
  findUnique.mockReset();
  updateMany.mockReset();
});

describe("isProUser", () => {
  it("reads the user's plan from the database", async () => {
    findUnique.mockResolvedValue({ isPro: true });
    await expect(isProUser("user_1")).resolves.toBe(true);
    expect(findUnique).toHaveBeenCalledWith({ where: { id: "user_1" }, select: { isPro: true } });
  });

  it("returns false for Free users", async () => {
    findUnique.mockResolvedValue({ isPro: false });
    await expect(isProUser("user_1")).resolves.toBe(false);
  });

  it("treats a missing user as Free", async () => {
    findUnique.mockResolvedValue(null);
    await expect(isProUser("missing")).resolves.toBe(false);
  });
});

describe("setUserPro", () => {
  it("updates only the given user's plan", async () => {
    updateMany.mockResolvedValue({ count: 1 });
    await expect(setUserPro("user_1", true)).resolves.toBe(true);
    expect(updateMany).toHaveBeenCalledWith({ where: { id: "user_1" }, data: { isPro: true } });
  });

  it("returns false when the user doesn't exist", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(setUserPro("missing", false)).resolves.toBe(false);
  });
});
