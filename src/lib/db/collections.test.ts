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
const queryRaw = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    collection: { create, findMany, findFirst, count, updateMany, deleteMany },
    item: { findMany: itemFindMany, deleteMany: itemDeleteMany },
    user: { findUniqueOrThrow },
    $queryRaw: queryRaw,
  },
}));

const {
  createCollection,
  deleteCollection,
  getAllCollections,
  getCollection,
  getCollectionsPage,
  getCollectionOptions,
  getFavoriteCollections,
  ownsCollections,
  setCollectionFavorite,
  updateCollection,
} = await import("@/lib/db/collections");
const { DEMO_USER_EMAIL, userScope } = await import("@/lib/db/current-user");
const { COLLECTIONS_PER_PAGE: PER_PAGE } = await import("@/lib/constants/pagination");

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
  queryRaw.mockReset();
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

describe("getFavoriteCollections", () => {
  it("loads the current user's favorite collections, most recently updated first", async () => {
    const updatedAt = new Date("2026-02-01T00:00:00Z");
    findMany.mockResolvedValue([
      {
        id: "col_fav",
        name: "Fav",
        description: null,
        isFavorite: true,
        updatedAt,
        items: [
          { item: { lastUsedAt: null, itemType: note } },
          { item: { lastUsedAt: null, itemType: snippet } },
          { item: { lastUsedAt: null, itemType: note } },
        ],
      },
    ]);

    const collections = await getFavoriteCollections();

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ...userScope, isFavorite: true },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      }),
    );
    expect(collections).toEqual([
      { id: "col_fav", name: "Fav", description: null, isFavorite: true, itemCount: 3, types: [note, snippet], favoritedAt: updatedAt },
    ]);
  });
});

describe("getCollectionsPage", () => {
  const summaryRow = (id: string) => ({
    id,
    name: id,
    description: null,
    isFavorite: false,
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    items: [{ item: { lastUsedAt: null, itemType: snippet } }],
  });
  // Values interpolated into the raw query: [email, offset, limit].
  const rawValues = (call: number) => queryRaw.mock.calls[call].slice(1);

  it("loads one page of ids in activity order, then only those collections", async () => {
    count.mockResolvedValue(PER_PAGE + 1);
    queryRaw.mockResolvedValue([{ id: "col_b" }, { id: "col_a" }]);
    findMany.mockResolvedValue([summaryRow("col_a"), summaryRow("col_b")]);

    const result = await getCollectionsPage(2);

    expect(count).toHaveBeenCalledWith({ where: userScope });
    expect(rawValues(0)).toEqual([DEMO_USER_EMAIL, PER_PAGE, PER_PAGE]);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ...userScope, id: { in: ["col_b", "col_a"] } } }),
    );
    expect(result).toMatchObject({ total: PER_PAGE + 1, page: 2, pageCount: 2 });
    expect(result.items.map((c) => c.id)).toEqual(["col_b", "col_a"]);
    expect(result.items[0]).toMatchObject({ itemCount: 1, types: [snippet] });
  });

  it("clamps a page past the end to the last page", async () => {
    count.mockResolvedValue(1);
    queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: "col_a" }]);
    findMany.mockResolvedValue([summaryRow("col_a")]);

    const result = await getCollectionsPage(4);

    expect(rawValues(0)).toEqual([DEMO_USER_EMAIL, 3 * PER_PAGE, PER_PAGE]);
    expect(rawValues(1)).toEqual([DEMO_USER_EMAIL, 0, PER_PAGE]);
    expect(result).toMatchObject({ total: 1, page: 1, pageCount: 1 });
  });

  it("skips loading collections when there are none", async () => {
    count.mockResolvedValue(0);
    queryRaw.mockResolvedValue([]);

    await expect(getCollectionsPage(1)).resolves.toEqual({ items: [], total: 0, page: 1, pageCount: 1 });
    expect(findMany).not.toHaveBeenCalled();
  });
});

describe("getCollection", () => {
  it("looks up the collection among the current user's collections without loading items", async () => {
    const collection = { id: "col_1", name: "React Patterns", description: null, isFavorite: false };
    findFirst.mockResolvedValue(collection);

    await expect(getCollection("col_1")).resolves.toEqual(collection);
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { ...userScope, id: "col_1" } }));
    expect(itemFindMany).not.toHaveBeenCalled();
  });

  it("returns null when the collection is missing or not owned", async () => {
    findFirst.mockResolvedValue(null);
    await expect(getCollection("other_users_col")).resolves.toBeNull();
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

describe("setCollectionFavorite", () => {
  it("sets the flag only on the current user's collection", async () => {
    updateMany.mockResolvedValue({ count: 1 });
    await expect(setCollectionFavorite("col_1", false)).resolves.toBe(true);
    expect(updateMany).toHaveBeenCalledWith({ where: { ...userScope, id: "col_1" }, data: { isFavorite: false } });
  });

  it("is false when the collection is missing or not owned", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(setCollectionFavorite("other_col", true)).resolves.toBe(false);
  });
});
