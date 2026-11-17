import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
const findMany = vi.fn();
const count = vi.fn();
const findUniqueOrThrow = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    collection: { create, findMany, count },
    user: { findUniqueOrThrow },
  },
}));

const { createCollection, getCollectionOptions, ownsCollections } = await import("@/lib/db/collections");
const { DEMO_USER_EMAIL, userScope } = await import("@/lib/db/current-user");

beforeEach(() => {
  create.mockReset();
  findMany.mockReset();
  count.mockReset();
  findUniqueOrThrow.mockReset();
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
