import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
const findMany = vi.fn();
const count = vi.fn();
const findFirst = vi.fn();
const findUniqueOrThrow = vi.fn();
const itemFindMany = vi.fn();
const updateMany = vi.fn();
const deleteMany = vi.fn();
const itemDeleteMany = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    collection: { create, findMany, findFirst, count, updateMany, deleteMany },
    item: { findMany: itemFindMany, deleteMany: itemDeleteMany },
    user: { findUniqueOrThrow },
  },
}));

const {
  createCollection,
  deleteCollection,
  getAllCollections,
  getCollectionOptions,
  getCollectionWithItems,
  ownsCollections,
  updateCollection,
} = await import("@/lib/db/collections");
const { DEMO_USER_EMAIL, userScope } = await import("@/lib/db/current-user");

beforeEach(() => {
  create.mockReset();
  findMany.mockReset();
  count.mockReset();
  findFirst.mockReset();
  findUniqueOrThrow.mockReset();
  itemFindMany.mockReset();
  updateMany.mockReset();
  deleteMany.mockReset();
  itemDeleteMany.mockReset();
});

const snippet = { id: "system_snippet", name: "snippet", icon: "Code", color: "#3b82f6" };
const note = { id: "system_note", name: "note", icon: "StickyNote", color: "#fde047" };

describe("getAllCollections", () => {
  it("returns every collection by latest activity, with item counts and types ranked by use", async () => {
    findMany.mockResolvedValue([
      {
        id: "col_old",
        name: "Old",
        description: null,
        isFavorite: false,
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        items: [],
      },
      {
        id: "col_used",
        name: "Used",
        description: "Busy",
        isFavorite: true,
        updatedAt: new Date("2026-01-01T00:00:00Z"),
        items: [
          { item: { lastUsedAt: new Date("2026-03-01T00:00:00Z"), itemType: note } },
          { item: { lastUsedAt: null, itemType: snippet } },
          { item: { lastUsedAt: null, itemType: snippet } },
        ],
      },
      {
        id: "col_new",
        name: "New",
        description: null,
        isFavorite: false,
        updatedAt: new Date("2026-02-01T00:00:00Z"),
        items: [],
      },
    ]);

    const collections = await getAllCollections();

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: userScope }));
    expect(collections.map((c) => c.id)).toEqual(["col_used", "col_new", "col_old"]);
    expect(collections[0]).toEqual({
      id: "col_used",
      name: "Used",
      description: "Busy",
      isFavorite: true,
      itemCount: 3,
      types: [snippet, note],
    });
  });
});

describe("getCollectionWithItems", () => {
  it("returns the owned collection with its items", async () => {
    findFirst.mockResolvedValue({ id: "col_1", name: "React Patterns", description: null, isFavorite: false });
    itemFindMany.mockResolvedValue([
      {
        id: "item_1",
        title: "useAuth",
        description: null,
        isFavorite: false,
        isPinned: true,
        createdAt: new Date("2026-01-15T10:00:00Z"),
        lastUsedAt: null,
        fileName: null,
        fileSize: null,
        itemType: snippet,
        tags: [{ tag: { name: "react" } }],
      },
    ]);

    const collection = await getCollectionWithItems("col_1");

    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { ...userScope, id: "col_1" } }));
    expect(itemFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ...userScope, collections: { some: { collectionId: "col_1" } } } }),
    );
    expect(collection).toMatchObject({ id: "col_1", name: "React Patterns", items: [{ id: "item_1", type: snippet, tags: ["react"] }] });
  });

  it("returns null without loading items when the collection is missing or not owned", async () => {
    findFirst.mockResolvedValue(null);

    await expect(getCollectionWithItems("other_users_col")).resolves.toBeNull();
    expect(itemFindMany).not.toHaveBeenCalled();
  });
});

describe("createCollection", () => {
  it("creates the collection for the current user and returns it as an empty summary", async () => {
    findUniqueOrThrow.mockResolvedValue({ id: "user_1" });
    create.mockResolvedValue({ id: "col_1", name: "React Patterns", description: "Hooks", isFavorite: false });

    const collection = await createCollection({ name: "React Patterns", description: "Hooks" });

    expect(findUniqueOrThrow).toHaveBeenCalledWith(expect.objectContaining({ where: { email: DEMO_USER_EMAIL } }));
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: "React Patterns", description: "Hooks", user: { connect: { id: "user_1" } } },
      }),
    );
    expect(collection).toEqual({
      id: "col_1",
      name: "React Patterns",
      description: "Hooks",
      isFavorite: false,
      itemCount: 0,
      types: [],
    });
  });
});

describe("getCollectionOptions", () => {
  it("returns the current user's collections sorted by name, ignoring case", async () => {
    findMany.mockResolvedValue([
      { id: "col_1", name: "React Patterns" },
      { id: "col_3", name: "devOps" },
      { id: "col_2", name: "AI Workflows" },
    ]);

    await expect(getCollectionOptions()).resolves.toEqual([
      { id: "col_2", name: "AI Workflows" },
      { id: "col_3", name: "devOps" },
      { id: "col_1", name: "React Patterns" },
    ]);
    expect(findMany).toHaveBeenCalledWith({ where: userScope, select: { id: true, name: true } });
  });
});

describe("ownsCollections", () => {
  it("is true when every id is one of the user's collections", async () => {
    count.mockResolvedValue(2);
    await expect(ownsCollections("user_1", ["col_1", "col_2"])).resolves.toBe(true);
    expect(count).toHaveBeenCalledWith({ where: { userId: "user_1", id: { in: ["col_1", "col_2"] } } });
  });

  it("is false when any id is unknown or owned by someone else", async () => {
    count.mockResolvedValue(1);
    await expect(ownsCollections("user_1", ["col_1", "other_users_col"])).resolves.toBe(false);
  });

  it("skips the query when there are no ids", async () => {
    await expect(ownsCollections("user_1", [])).resolves.toBe(true);
    expect(count).not.toHaveBeenCalled();
  });
});

describe("updateCollection", () => {
  it("updates the user's collection and returns its new fields", async () => {
    updateMany.mockResolvedValue({ count: 1 });
    await expect(updateCollection("col_1", { name: "Renamed", description: null })).resolves.toEqual({
      id: "col_1",
      name: "Renamed",
      description: null,
    });
    expect(updateMany).toHaveBeenCalledWith({
      where: { ...userScope, id: "col_1" },
      data: { name: "Renamed", description: null },
    });
  });

  it("returns null when the collection is missing or not owned", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(updateCollection("other_col", { name: "X", description: null })).resolves.toBeNull();
  });
});

describe("deleteCollection", () => {
  it("deletes only the user's collection, never its items", async () => {
    deleteMany.mockResolvedValue({ count: 1 });
    await expect(deleteCollection("col_1")).resolves.toBe(true);
    expect(deleteMany).toHaveBeenCalledWith({ where: { ...userScope, id: "col_1" } });
    expect(itemDeleteMany).not.toHaveBeenCalled();
  });

  it("is false when the collection is missing or not owned", async () => {
    deleteMany.mockResolvedValue({ count: 0 });
    await expect(deleteCollection("other_col")).resolves.toBe(false);
  });
});
