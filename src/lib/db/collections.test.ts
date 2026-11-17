import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
const findUniqueOrThrow = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: {
    collection: { create },
    user: { findUniqueOrThrow },
  },
}));

const { createCollection } = await import("@/lib/db/collections");
const { DEMO_USER_EMAIL } = await import("@/lib/db/current-user");

beforeEach(() => {
  create.mockReset();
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
