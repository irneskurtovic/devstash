import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import {
  createCollection as createCollectionRecord,
  getCollectionOptions as getCollectionOptionsRecord,
} from "@/lib/db/collections";
import type { CollectionSummary } from "@/types/collection";

import { createCollection, getCollectionOptions } from "./collections";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/collections", () => ({ createCollection: vi.fn(), getCollectionOptions: vi.fn() }));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockCreate = vi.mocked(createCollectionRecord);
const mockOptions = vi.mocked(getCollectionOptionsRecord);
const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });

const created: CollectionSummary = {
  id: "col_1",
  name: "React Patterns",
  description: null,
  isFavorite: false,
  itemCount: 0,
  types: [],
};

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("createCollection action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await createCollection({ name: "React Patterns" });
    expect(result).toEqual({ success: false, data: null, error: "You're not signed in.", fieldErrors: undefined });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns the first error per field for invalid input", async () => {
    signedIn();
    const result = await createCollection({ name: "  ", description: "a".repeat(2_001) });
    expect(result.success).toBe(false);
    expect(result.error).toBe("Name is required");
    expect(result.fieldErrors).toEqual({
      name: "Name is required",
      description: "Description must be at most 2,000 characters",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates the collection from the parsed input", async () => {
    signedIn();
    mockCreate.mockResolvedValue(created);
    const result = await createCollection({ name: " React Patterns ", description: "" });
    expect(mockCreate).toHaveBeenCalledWith({ name: "React Patterns", description: null });
    expect(result).toEqual({ success: true, data: created, error: null });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockCreate.mockRejectedValue(new Error("connection lost"));
    const result = await createCollection({ name: "React Patterns" });
    expect(result).toMatchObject({
      success: false,
      data: null,
      error: "Couldn't create the collection. Please try again.",
    });
  });
});

describe("getCollectionOptions action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(getCollectionOptions()).resolves.toEqual({
      success: false,
      data: null,
      error: "You're not signed in.",
    });
    expect(mockOptions).not.toHaveBeenCalled();
  });

  it("returns the user's collections", async () => {
    signedIn();
    const options = [{ id: "col_1", name: "React Patterns" }];
    mockOptions.mockResolvedValue(options);
    await expect(getCollectionOptions()).resolves.toEqual({ success: true, data: options, error: null });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockOptions.mockRejectedValue(new Error("db down"));
    await expect(getCollectionOptions()).resolves.toEqual({
      success: false,
      data: null,
      error: "Couldn't load your collections.",
    });
  });
});
