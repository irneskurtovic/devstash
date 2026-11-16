import { beforeEach, describe, expect, it, vi } from "vitest";

const findFirst = vi.fn();
vi.mock("@/lib/prisma", () => ({ prisma: { item: { findFirst } } }));

const { getItemDetail } = await import("@/lib/db/items");
const { userScope } = await import("@/lib/db/current-user");

const createdAt = new Date("2026-01-15T10:00:00.000Z");
const updatedAt = new Date("2026-02-01T12:30:00.000Z");

const row = {
  id: "item_1",
  title: "useAuth hook",
  description: "Auth hook",
  isFavorite: true,
  isPinned: false,
  createdAt,
  lastUsedAt: null,
  itemType: { id: "system_snippet", name: "snippet", icon: "Code", color: "#3b82f6" },
  tags: [{ tag: { name: "auth" } }, { tag: { name: "react" } }],
  contentType: "TEXT",
  content: "export function useAuth() {}",
  language: "typescript",
  url: null,
  fileUrl: null,
  fileName: null,
  updatedAt,
  collections: [{ collection: { id: "col_1", name: "React Patterns" } }],
};

beforeEach(() => {
  findFirst.mockReset();
});

describe("getItemDetail", () => {
  it("only looks up the item among the current user's items", async () => {
    findFirst.mockResolvedValue(row);
    await getItemDetail("item_1");
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { ...userScope, id: "item_1" } }));
  });

  it("returns null when the item is missing or owned by someone else", async () => {
    findFirst.mockResolvedValue(null);
    await expect(getItemDetail("other_users_item")).resolves.toBeNull();
  });

  it("flattens type, tags and collections", async () => {
    findFirst.mockResolvedValue(row);
    await expect(getItemDetail("item_1")).resolves.toEqual({
      id: "item_1",
      title: "useAuth hook",
      description: "Auth hook",
      isFavorite: true,
      isPinned: false,
      createdAt,
      lastUsedAt: null,
      type: { id: "system_snippet", name: "snippet", icon: "Code", color: "#3b82f6" },
      tags: ["auth", "react"],
      contentType: "TEXT",
      content: "export function useAuth() {}",
      language: "typescript",
      url: null,
      fileUrl: null,
      fileName: null,
      updatedAt,
      collections: [{ id: "col_1", name: "React Patterns" }],
    });
  });

  it("returns an empty collections list when the item is in none", async () => {
    findFirst.mockResolvedValue({ ...row, collections: [] });
    const item = await getItemDetail("item_1");
    expect(item?.collections).toEqual([]);
  });
});
