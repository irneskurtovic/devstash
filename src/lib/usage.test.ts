import { beforeEach, describe, expect, it, vi } from "vitest";

const { itemCount, collectionCount } = vi.hoisted(() => ({ itemCount: vi.fn(), collectionCount: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: { item: { count: itemCount }, collection: { count: collectionCount } },
}));

import { MAX_COLLECTIONS, MAX_ITEMS, canCreateCollection, canCreateItem, getUserUsage } from "./usage";

beforeEach(() => {
  itemCount.mockResolvedValue(0);
  collectionCount.mockResolvedValue(0);
});

describe("limits", () => {
  it("are 50 items and 3 collections", () => {
    expect(MAX_ITEMS).toBe(50);
    expect(MAX_COLLECTIONS).toBe(3);
  });
});

describe("canCreateItem", () => {
  it("allows Free users under the limit and counts only their items", async () => {
    itemCount.mockResolvedValue(MAX_ITEMS - 1);
    expect(await canCreateItem("user_1", false)).toBe(true);
    expect(itemCount).toHaveBeenCalledWith({ where: { userId: "user_1" } });
  });

  it("blocks Free users exactly at the limit", async () => {
    itemCount.mockResolvedValue(MAX_ITEMS);
    expect(await canCreateItem("user_1", false)).toBe(false);
  });

  it("blocks Free users already over the limit", async () => {
    itemCount.mockResolvedValue(MAX_ITEMS + 5);
    expect(await canCreateItem("user_1", false)).toBe(false);
  });

  it("lets Pro users bypass the limit without counting", async () => {
    itemCount.mockResolvedValue(MAX_ITEMS * 10);
    expect(await canCreateItem("user_1", true)).toBe(true);
    expect(itemCount).not.toHaveBeenCalled();
  });
});

describe("canCreateCollection", () => {
  it("allows Free users under the limit and counts only their collections", async () => {
    collectionCount.mockResolvedValue(MAX_COLLECTIONS - 1);
    expect(await canCreateCollection("user_1", false)).toBe(true);
    expect(collectionCount).toHaveBeenCalledWith({ where: { userId: "user_1" } });
  });

  it("blocks Free users exactly at the limit", async () => {
    collectionCount.mockResolvedValue(MAX_COLLECTIONS);
    expect(await canCreateCollection("user_1", false)).toBe(false);
  });

  it("lets Pro users bypass the limit without counting", async () => {
    collectionCount.mockResolvedValue(MAX_COLLECTIONS * 10);
    expect(await canCreateCollection("user_1", true)).toBe(true);
    expect(collectionCount).not.toHaveBeenCalled();
  });
});

describe("getUserUsage", () => {
  it("returns counts and allows creating under the limits", async () => {
    itemCount.mockResolvedValue(12);
    collectionCount.mockResolvedValue(2);
    expect(await getUserUsage("user_1", false)).toEqual({
      itemCount: 12,
      collectionCount: 2,
      canCreateItem: true,
      canCreateCollection: true,
    });
  });

  it("blocks creating for Free users at the limits", async () => {
    itemCount.mockResolvedValue(MAX_ITEMS);
    collectionCount.mockResolvedValue(MAX_COLLECTIONS);
    expect(await getUserUsage("user_1", false)).toMatchObject({ canCreateItem: false, canCreateCollection: false });
  });

  it("still reports counts for Pro users but never blocks them", async () => {
    itemCount.mockResolvedValue(MAX_ITEMS + 1);
    collectionCount.mockResolvedValue(MAX_COLLECTIONS + 1);
    expect(await getUserUsage("user_1", true)).toEqual({
      itemCount: MAX_ITEMS + 1,
      collectionCount: MAX_COLLECTIONS + 1,
      canCreateItem: true,
      canCreateCollection: true,
    });
  });
});
