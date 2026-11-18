import { beforeEach, describe, expect, it, vi } from "vitest";

const findFirst = vi.fn();
const findMany = vi.fn();
const update = vi.fn();
const deleteMany = vi.fn();
const updateMany = vi.fn();
const create = vi.fn();
const count = vi.fn();
const findFirstOrThrow = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    item: { findFirst, findMany, update, updateMany, deleteMany, create, count },
    itemType: { findFirstOrThrow },
  },
}));

const {
  createItem,
  deleteItem,
  getItemDetail,
  getFavoriteItems,
  getItemFile,
  getItemsByType,
  getItemsInCollection,
  getSearchItems,
  isFileKeyInUse,
  setItemFavorite,
  setItemPinned,
  updateItem,
} = await import("@/lib/db/items");
const { userScope } = await import("@/lib/db/current-user");

const USER = "user_1";
const scope = userScope(USER);
const { ITEMS_PER_PAGE: PER_PAGE } = await import("@/lib/constants/pagination");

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
  fileSize: null,
  updatedAt,
  collections: [{ collection: { id: "col_1", name: "React Patterns" } }],
};

beforeEach(() => {
  findFirst.mockReset();
  findMany.mockReset();
  update.mockReset();
  deleteMany.mockReset();
  create.mockReset();
  count.mockReset();
  findFirstOrThrow.mockReset();
});

describe("getItemsByType", () => {
  const where = { ...scope, itemType: { name: "snippet", isSystem: true } };

  it("loads only the requested page with the total count", async () => {
    count.mockResolvedValue(2 * PER_PAGE + 1);
    findMany.mockResolvedValue([row]);

    const result = await getItemsByType(USER, "snippet", 2);

    expect(count).toHaveBeenCalledWith({ where });
    expect(findMany).toHaveBeenCalledTimes(1);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where, skip: PER_PAGE, take: PER_PAGE }));
    expect(result).toMatchObject({ total: 2 * PER_PAGE + 1, page: 2, pageCount: 3, items: [{ id: "item_1", tags: ["auth", "react"] }] });
  });

  it("lists pinned items first, then by recency", async () => {
    count.mockResolvedValue(1);
    findMany.mockResolvedValue([row]);

    await getItemsByType(USER, "snippet", 1);

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [{ isPinned: "desc" }, { lastUsedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      }),
    );
  });

  it("clamps a page past the end to the last page", async () => {
    count.mockResolvedValue(PER_PAGE + 1);
    findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([row]);

    const result = await getItemsByType(USER, "snippet", 5);

    expect(findMany).toHaveBeenNthCalledWith(1, expect.objectContaining({ skip: 4 * PER_PAGE, take: PER_PAGE }));
    expect(findMany).toHaveBeenNthCalledWith(2, expect.objectContaining({ skip: PER_PAGE, take: PER_PAGE }));
    expect(result).toMatchObject({ total: PER_PAGE + 1, page: 2, pageCount: 2, items: [{ id: "item_1" }] });
  });

  it("returns a single empty page when there are no items", async () => {
    count.mockResolvedValue(0);
    findMany.mockResolvedValue([]);

    await expect(getItemsByType(USER, "snippet", 1)).resolves.toEqual({ items: [], total: 0, page: 1, pageCount: 1 });
    expect(findMany).toHaveBeenCalledTimes(1);
  });
});

describe("getItemsInCollection", () => {
  it("pages through the current user's items in the collection", async () => {
    count.mockResolvedValue(1);
    findMany.mockResolvedValue([row]);
    const where = { ...scope, collections: { some: { collectionId: "col_1" } } };

    const result = await getItemsInCollection(USER, "col_1", 1);

    expect(count).toHaveBeenCalledWith({ where });
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where, skip: 0, take: PER_PAGE }));
    expect(result).toMatchObject({ total: 1, page: 1, pageCount: 1 });
  });
});

describe("getFavoriteItems", () => {
  it("loads the current user's favorite items, most recently updated first", async () => {
    findMany.mockResolvedValue([row]);

    const items = await getFavoriteItems(USER);

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ...scope, isFavorite: true },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      }),
    );
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ id: "item_1", favoritedAt: updatedAt, tags: ["auth", "react"], type: { name: "snippet" } });
    expect(items[0]).not.toHaveProperty("updatedAt");
  });

  it("returns an empty list when nothing is favorited", async () => {
    findMany.mockResolvedValue([]);
    await expect(getFavoriteItems(USER)).resolves.toEqual([]);
  });
});

describe("getItemDetail", () => {
  it("only looks up the item among the current user's items", async () => {
    findFirst.mockResolvedValue(row);
    await getItemDetail(USER, "item_1");
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { ...scope, id: "item_1" } }));
  });

  it("returns null when the item is missing or owned by someone else", async () => {
    findFirst.mockResolvedValue(null);
    await expect(getItemDetail(USER, "other_users_item")).resolves.toBeNull();
  });

  it("flattens type, tags and collections", async () => {
    findFirst.mockResolvedValue(row);
    await expect(getItemDetail(USER, "item_1")).resolves.toEqual({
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
      fileSize: null,
      updatedAt,
      collections: [{ id: "col_1", name: "React Patterns" }],
    });
  });

  it("returns an empty collections list when the item is in none", async () => {
    findFirst.mockResolvedValue({ ...row, collections: [] });
    const item = await getItemDetail(USER, "item_1");
    expect(item?.collections).toEqual([]);
  });
});

describe("updateItem", () => {
  const data = {
    title: "New title",
    description: null,
    content: "new content",
    language: "ts",
    url: "https://example.com",
    tags: ["react", "new-tag"],
    collectionIds: ["col_1", "col_3"],
  };

  function existing(typeName: string, collectionIds = ["col_1", "col_2"]) {
    findFirst.mockResolvedValue({
      itemType: { name: typeName },
      collections: collectionIds.map((collectionId) => ({ collectionId })),
    });
    update.mockResolvedValue(row);
  }

  it("returns null without updating when the item is missing or not owned", async () => {
    findFirst.mockResolvedValue(null);
    await expect(updateItem(USER, "other_users_item", data)).resolves.toBeNull();
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { ...scope, id: "other_users_item" } }));
    expect(update).not.toHaveBeenCalled();
  });

  it("replaces all tags, connecting or creating them for the owner", async () => {
    existing("snippet");
    await updateItem(USER, "item_1", data);
    const { tags } = update.mock.calls[0][0].data;
    expect(tags.deleteMany).toEqual({});
    expect(tags.create).toEqual(
      ["react", "new-tag"].map((name) => ({
        tag: {
          connectOrCreate: {
            where: { userId_name: { userId: "user_1", name } },
            create: { name, user: { connect: { id: "user_1" } } },
          },
        },
      })),
    );
  });

  it("removes deselected collections and links only new ones, keeping existing links", async () => {
    existing("snippet");
    await updateItem(USER, "item_1", data);
    const { collections } = update.mock.calls[0][0].data;
    expect(collections.deleteMany).toEqual({ collectionId: { notIn: ["col_1", "col_3"] } });
    expect(collections.create).toEqual([{ collection: { connect: { id: "col_3" } } }]);
  });

  it("removes every collection link when none are selected", async () => {
    existing("snippet");
    await updateItem(USER, "item_1", { ...data, collectionIds: [] });
    const { collections } = update.mock.calls[0][0].data;
    expect(collections).toEqual({ deleteMany: { collectionId: { notIn: [] } }, create: [] });
  });

  it("writes content and language for snippets but not the URL", async () => {
    existing("snippet");
    await updateItem(USER, "item_1", data);
    const written = update.mock.calls[0][0].data;
    expect(written).toMatchObject({ title: "New title", description: null, content: "new content", language: "ts" });
    expect(written).not.toHaveProperty("url");
  });

  it("writes only the URL for links", async () => {
    existing("link");
    await updateItem(USER, "item_1", data);
    const written = update.mock.calls[0][0].data;
    expect(written.url).toBe("https://example.com");
    expect(written).not.toHaveProperty("content");
    expect(written).not.toHaveProperty("language");
  });

  it("returns the updated item in drawer shape", async () => {
    existing("snippet");
    const item = await updateItem(USER, "item_1", data);
    expect(item?.tags).toEqual(["auth", "react"]);
    expect(item?.collections).toEqual([{ id: "col_1", name: "React Patterns" }]);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "item_1" } }));
  });
});

describe("deleteItem", () => {
  it("deletes only an item owned by the current user", async () => {
    findFirst.mockResolvedValue({ contentType: "TEXT", fileUrl: null });
    deleteMany.mockResolvedValue({ count: 1 });
    await expect(deleteItem(USER, "item_1")).resolves.toEqual({ fileKey: null });
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { ...scope, id: "item_1" } }));
    expect(deleteMany).toHaveBeenCalledWith({ where: { ...scope, id: "item_1" } });
  });

  it("returns the file key of a deleted file item", async () => {
    findFirst.mockResolvedValue({ contentType: "FILE", fileUrl: "users/user_1/key.pdf" });
    deleteMany.mockResolvedValue({ count: 1 });
    await expect(deleteItem(USER, "item_1")).resolves.toEqual({ fileKey: "users/user_1/key.pdf" });
  });

  it("returns null when the item is missing or not owned", async () => {
    findFirst.mockResolvedValue(null);
    await expect(deleteItem(USER, "other_users_item")).resolves.toBeNull();
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it("returns null when the item disappears before the delete", async () => {
    findFirst.mockResolvedValue({ contentType: "FILE", fileUrl: "users/user_1/key.pdf" });
    deleteMany.mockResolvedValue({ count: 0 });
    await expect(deleteItem(USER, "item_1")).resolves.toBeNull();
  });
});

describe("getItemFile", () => {
  it("looks up a FILE item among the current user's items", async () => {
    findFirst.mockResolvedValue({ fileUrl: "users/user_1/key.png", fileName: "logo.png", itemType: { name: "image" } });
    await expect(getItemFile(USER, "item_1")).resolves.toEqual({
      fileKey: "users/user_1/key.png",
      fileName: "logo.png",
      typeName: "image",
    });
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { ...scope, id: "item_1", contentType: "FILE" } }),
    );
  });

  it("returns null when there is no item or no stored file", async () => {
    findFirst.mockResolvedValue(null);
    await expect(getItemFile(USER, "missing")).resolves.toBeNull();
    findFirst.mockResolvedValue({ fileUrl: null, fileName: null, itemType: { name: "file" } });
    await expect(getItemFile(USER, "item_1")).resolves.toBeNull();
  });
});

describe("item file URLs", () => {
  it("exposes the download route instead of the R2 key", async () => {
    findFirst.mockResolvedValue({ ...row, contentType: "FILE", fileUrl: "users/user_1/key.pdf", fileName: "a.pdf", fileSize: 10 });
    const item = await getItemDetail(USER, "item_1");
    expect(item?.fileUrl).toBe("/api/items/item_1/download");
    expect(item?.fileSize).toBe(10);
  });
});

describe("isFileKeyInUse", () => {
  it("checks every item for the key", async () => {
    findFirst.mockResolvedValue({ id: "item_1" });
    await expect(isFileKeyInUse("users/user_1/key.pdf")).resolves.toBe(true);
    expect(findFirst).toHaveBeenCalledWith({ where: { fileUrl: "users/user_1/key.pdf" }, select: { id: true } });

    findFirst.mockResolvedValue(null);
    await expect(isFileKeyInUse("users/user_1/other.pdf")).resolves.toBe(false);
  });
});

describe("createItem", () => {
  const data = {
    typeName: "snippet" as const,
    title: "useAuth hook",
    description: null,
    content: "export function useAuth() {}",
    language: "typescript",
    url: "https://example.com",
    tags: ["auth", "react"],
    fileKey: null,
    collectionIds: [] as string[],
  };

  function setup(contentType = "TEXT") {
    findFirstOrThrow.mockResolvedValue({ id: "system_snippet", contentType });
    create.mockResolvedValue(row);
  }

  it("creates the item for the current user with the system type's content type", async () => {
    setup();
    const item = await createItem(USER, data);
    expect(findFirstOrThrow).toHaveBeenCalledWith(expect.objectContaining({ where: { name: "snippet", isSystem: true } }));
    const written = create.mock.calls[0][0].data;
    expect(written).toMatchObject({
      title: "useAuth hook",
      contentType: "TEXT",
      user: { connect: { id: "user_1" } },
      itemType: { connect: { id: "system_snippet" } },
    });
    expect(item.id).toBe("item_1");
    expect(item.tags).toEqual(["auth", "react"]);
  });

  it("connects or creates tags for the owner", async () => {
    setup();
    await createItem(USER, data);
    expect(create.mock.calls[0][0].data.tags.create).toEqual(
      ["auth", "react"].map((name) => ({
        tag: {
          connectOrCreate: {
            where: { userId_name: { userId: "user_1", name } },
            create: { name, user: { connect: { id: "user_1" } } },
          },
        },
      })),
    );
  });

  it("links the item to the chosen collections", async () => {
    setup();
    await createItem(USER, { ...data, collectionIds: ["col_1", "col_2"] });
    expect(create.mock.calls[0][0].data.collections).toEqual({
      create: [{ collection: { connect: { id: "col_1" } } }, { collection: { connect: { id: "col_2" } } }],
    });
  });

  it("stores only the fields the type has", async () => {
    setup();
    await createItem(USER, data);
    expect(create.mock.calls[0][0].data).toMatchObject({ content: data.content, language: "typescript", url: null });

    create.mockClear();
    setup("URL");
    await createItem(USER, { ...data, typeName: "link" });
    expect(create.mock.calls[0][0].data).toMatchObject({
      contentType: "URL",
      content: null,
      language: null,
      url: "https://example.com",
    });
  });

  it("stores the uploaded file for FILE types only", async () => {
    const file = { key: "users/user_1/key.pdf", fileName: "spec.pdf", fileSize: 1234 };
    setup("FILE");
    await createItem(USER, { ...data, typeName: "file", fileKey: file.key }, file);
    expect(create.mock.calls[0][0].data).toMatchObject({
      contentType: "FILE",
      content: null,
      url: null,
      fileUrl: file.key,
      fileName: "spec.pdf",
      fileSize: 1234,
    });

    create.mockClear();
    setup("TEXT");
    await createItem(USER, data, file);
    expect(create.mock.calls[0][0].data).not.toHaveProperty("fileUrl");
  });
});

describe("getSearchItems", () => {
  const searchRow = {
    id: "item_1",
    title: "useAuth hook",
    description: null,
    isFavorite: false,
    isPinned: false,
    createdAt,
    lastUsedAt: null,
    fileName: null,
    fileSize: null,
    itemType: { id: "system_snippet", name: "snippet", icon: "Code", color: "#3b82f6" },
    tags: [{ tag: { name: "auth" } }],
    content: "export function\n  useAuth() {}",
    url: null,
  };

  it("only reads the current user's items, most recent first", async () => {
    findMany.mockResolvedValue([]);
    await getSearchItems(USER);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: scope, orderBy: expect.any(Array) }),
    );
  });

  it("returns summaries with a single-line content preview", async () => {
    findMany.mockResolvedValue([searchRow]);
    const [result] = await getSearchItems(USER);
    expect(result).toEqual({
      id: "item_1",
      title: "useAuth hook",
      description: null,
      isFavorite: false,
      isPinned: false,
      createdAt,
      lastUsedAt: null,
      fileName: null,
      fileSize: null,
      type: { id: "system_snippet", name: "snippet", icon: "Code", color: "#3b82f6" },
      tags: ["auth"],
      preview: "export function useAuth() {}",
    });
    expect(result).not.toHaveProperty("content");
  });

  it("falls back to the link URL, then the file name", async () => {
    findMany.mockResolvedValue([
      { ...searchRow, id: "link", content: null, url: "https://example.com" },
      { ...searchRow, id: "file", content: null, fileName: "notes.pdf" },
      { ...searchRow, id: "empty", content: null },
    ]);
    const results = await getSearchItems(USER);
    expect(results.map(({ preview }) => preview)).toEqual(["https://example.com", "notes.pdf", null]);
  });
});

describe("setItemFavorite", () => {
  it("sets the flag only on the current user's item", async () => {
    updateMany.mockReset().mockResolvedValue({ count: 1 });
    await expect(setItemFavorite(USER, "item_1", true)).resolves.toBe(true);
    expect(updateMany).toHaveBeenCalledWith({ where: { ...scope, id: "item_1" }, data: { isFavorite: true } });
  });

  it("is false when the item is missing or not owned", async () => {
    updateMany.mockReset().mockResolvedValue({ count: 0 });
    await expect(setItemFavorite(USER, "other_users_item", false)).resolves.toBe(false);
  });
});

describe("setItemPinned", () => {
  it("sets the pin only on the current user's item", async () => {
    updateMany.mockReset().mockResolvedValue({ count: 1 });
    await expect(setItemPinned(USER, "item_1", true)).resolves.toBe(true);
    expect(updateMany).toHaveBeenCalledWith({ where: { ...scope, id: "item_1" }, data: { isPinned: true } });
  });

  it("is false when the item is missing or not owned", async () => {
    updateMany.mockReset().mockResolvedValue({ count: 0 });
    await expect(setItemPinned(USER, "other_users_item", false)).resolves.toBe(false);
  });
});


describe("per-user scoping", () => {
  const OTHER = "user_2";

  it("scopes reads and writes to the user passed in, never a fixed account", async () => {
    findFirst.mockResolvedValue(null);
    findMany.mockResolvedValue([]);
    updateMany.mockReset().mockResolvedValue({ count: 0 });

    await getItemDetail(OTHER, "item_1");
    await getItemFile(OTHER, "item_1");
    await getFavoriteItems(OTHER);
    await setItemFavorite(OTHER, "item_1", true);

    expect(findFirst).toHaveBeenNthCalledWith(1, expect.objectContaining({ where: { userId: OTHER, id: "item_1" } }));
    expect(findFirst).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ where: { userId: OTHER, id: "item_1", contentType: "FILE" } }),
    );
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: OTHER, isFavorite: true } }));
    expect(updateMany).toHaveBeenCalledWith({ where: { userId: OTHER, id: "item_1" }, data: { isFavorite: true } });
  });

  it("can't update or delete another user's item", async () => {
    findFirst.mockResolvedValue(null);
    await expect(updateItem(OTHER, "item_1", { title: "x", description: null, content: null, language: null, url: null, tags: [], collectionIds: [] })).resolves.toBeNull();
    await expect(deleteItem(OTHER, "item_1")).resolves.toBeNull();
    expect(update).not.toHaveBeenCalled();
    expect(deleteMany).not.toHaveBeenCalled();
  });

  it("creates items and their tags for the given user", async () => {
    findFirstOrThrow.mockResolvedValue({ id: "system_note", contentType: "TEXT" });
    create.mockResolvedValue(row);
    await createItem(OTHER, {
      typeName: "note",
      title: "Note",
      description: null,
      content: "text",
      language: null,
      url: null,
      tags: ["a"],
      fileKey: null,
      collectionIds: [],
    });
    const written = create.mock.calls[0][0].data;
    expect(written.user).toEqual({ connect: { id: OTHER } });
    expect(written.tags.create[0].tag.connectOrCreate.where).toEqual({ userId_name: { userId: OTHER, name: "a" } });
  });
});
