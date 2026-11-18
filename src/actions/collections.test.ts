import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import {
  createCollection as createCollectionRecord,
  deleteCollection as deleteCollectionRecord,
  getCollectionOptions as getCollectionOptionsRecord,
  setCollectionFavorite as setCollectionFavoriteRecord,
  updateCollection as updateCollectionRecord,
} from "@/lib/db/collections";
import { isProUser } from "@/lib/db/plan";
import { canCreateCollection } from "@/lib/usage";
import type { CollectionSummary } from "@/types/collection";

import {
  createCollection,
  deleteCollection,
  getCollectionOptions,
  setCollectionFavorite,
  updateCollection,
} from "./collections";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/collections", () => ({
  createCollection: vi.fn(),
  deleteCollection: vi.fn(),
  getCollectionOptions: vi.fn(),
  setCollectionFavorite: vi.fn(),
  updateCollection: vi.fn(),
}));
vi.mock("@/lib/db/plan", () => ({ isProUser: vi.fn() }));
vi.mock("@/lib/usage", () => ({ canCreateCollection: vi.fn() }));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockCreate = vi.mocked(createCollectionRecord);
const mockOptions = vi.mocked(getCollectionOptionsRecord);
const mockUpdate = vi.mocked(updateCollectionRecord);
const mockDelete = vi.mocked(deleteCollectionRecord);
const mockSetFavorite = vi.mocked(setCollectionFavoriteRecord);
const mockIsPro = vi.mocked(isProUser);
const mockCanCreate = vi.mocked(canCreateCollection);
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
  beforeEach(() => {
    mockIsPro.mockResolvedValue(false);
    mockCanCreate.mockResolvedValue(true);
  });

  it("rejects new collections once a Free user reaches the limit", async () => {
    signedIn();
    mockCanCreate.mockResolvedValue(false);
    const result = await createCollection({ name: "Fourth" });
    expect(mockIsPro).toHaveBeenCalledWith("user_1");
    expect(mockCanCreate).toHaveBeenCalledWith("user_1", false);
    expect(result).toMatchObject({
      success: false,
      error: "You've reached the Free limit of 3 collections. Upgrade to Pro for unlimited collections.",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("passes the Pro plan to the limit check", async () => {
    signedIn();
    mockIsPro.mockResolvedValue(true);
    mockCreate.mockResolvedValue(created);
    expect((await createCollection({ name: "Fourth" })).success).toBe(true);
    expect(mockCanCreate).toHaveBeenCalledWith("user_1", true);
  });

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
    expect(mockCreate).toHaveBeenCalledWith("user_1", { name: "React Patterns", description: null });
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

describe("updateCollection action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await updateCollection("col_1", { name: "Renamed" });
    expect(result).toMatchObject({ success: false, error: "You're not signed in." });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("rejects an empty id", async () => {
    signedIn();
    const result = await updateCollection("", { name: "Renamed" });
    expect(result).toMatchObject({ success: false, error: "Collection not found." });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input", async () => {
    signedIn();
    const result = await updateCollection("col_1", { name: " " });
    expect(result).toMatchObject({ success: false, error: "Name is required", fieldErrors: { name: "Name is required" } });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("updates the collection from the parsed input", async () => {
    signedIn();
    const updated = { id: "col_1", name: "Renamed", description: "Hooks" };
    mockUpdate.mockResolvedValue(updated);
    const result = await updateCollection("col_1", { name: " Renamed ", description: " Hooks " });
    expect(mockUpdate).toHaveBeenCalledWith("user_1", "col_1", { name: "Renamed", description: "Hooks" });
    expect(result).toEqual({ success: true, data: updated, error: null });
  });

  it("reports a missing or not-owned collection", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(null);
    const result = await updateCollection("other_col", { name: "Renamed" });
    expect(result).toMatchObject({ success: false, data: null, error: "Collection not found." });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockUpdate.mockRejectedValue(new Error("db down"));
    const result = await updateCollection("col_1", { name: "Renamed" });
    expect(result).toMatchObject({ success: false, error: "Couldn't update the collection. Please try again." });
  });
});

describe("deleteCollection action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(deleteCollection("col_1")).resolves.toEqual({
      success: false,
      data: null,
      error: "You're not signed in.",
    });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("rejects an empty id", async () => {
    signedIn();
    await expect(deleteCollection("")).resolves.toMatchObject({ success: false, error: "Collection not found." });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("deletes the collection", async () => {
    signedIn();
    mockDelete.mockResolvedValue(true);
    await expect(deleteCollection("col_1")).resolves.toEqual({ success: true, data: { id: "col_1" }, error: null });
    expect(mockDelete).toHaveBeenCalledWith("user_1", "col_1");
  });

  it("reports a missing or not-owned collection", async () => {
    signedIn();
    mockDelete.mockResolvedValue(false);
    await expect(deleteCollection("other_col")).resolves.toMatchObject({
      success: false,
      error: "Collection not found.",
    });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockDelete.mockRejectedValue(new Error("db down"));
    await expect(deleteCollection("col_1")).resolves.toMatchObject({
      success: false,
      error: "Couldn't delete the collection. Please try again.",
    });
  });
});

describe("setCollectionFavorite action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(setCollectionFavorite("col_1", true)).resolves.toEqual({
      success: false,
      data: null,
      error: "You're not signed in.",
    });
    expect(mockSetFavorite).not.toHaveBeenCalled();
  });

  it("rejects an empty id or a non-boolean value", async () => {
    signedIn();
    await expect(setCollectionFavorite("", true)).resolves.toMatchObject({ error: "Collection not found." });
    await expect(setCollectionFavorite("col_1", 1 as unknown as boolean)).resolves.toMatchObject({
      error: "Collection not found.",
    });
    expect(mockSetFavorite).not.toHaveBeenCalled();
  });

  it("sets the requested value and returns it", async () => {
    signedIn();
    mockSetFavorite.mockResolvedValue(true);
    await expect(setCollectionFavorite("col_1", true)).resolves.toEqual({
      success: true,
      data: { id: "col_1", isFavorite: true },
      error: null,
    });
    expect(mockSetFavorite).toHaveBeenCalledWith("user_1", "col_1", true);
  });

  it("reports a missing or unowned collection", async () => {
    signedIn();
    mockSetFavorite.mockResolvedValue(false);
    await expect(setCollectionFavorite("other_col", false)).resolves.toMatchObject({
      success: false,
      error: "Collection not found.",
    });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockSetFavorite.mockRejectedValue(new Error("db down"));
    await expect(setCollectionFavorite("col_1", true)).resolves.toEqual({
      success: false,
      data: null,
      error: "Couldn't update favorites. Please try again.",
    });
  });
});

// The /demo showcase is read-only: every write is scoped to the session user, so guests (no session)
// and other users can never change demo-owned collections.
describe("demo-owned collections", () => {
  const demoCollectionId = "demo_col";

  it("are never written for signed-out guests", async () => {
    mockAuth.mockResolvedValue(null);
    const results = await Promise.all([
      updateCollection(demoCollectionId, { name: "Renamed" }),
      deleteCollection(demoCollectionId),
      setCollectionFavorite(demoCollectionId, true),
    ]);
    for (const result of results) expect(result).toMatchObject({ success: false, error: "You're not signed in." });
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockSetFavorite).not.toHaveBeenCalled();
  });

  it("are only looked up among another signed-in user's own collections, so they're not found", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(null);
    mockDelete.mockResolvedValue(false);
    mockSetFavorite.mockResolvedValue(false);

    const results = await Promise.all([
      updateCollection(demoCollectionId, { name: "Renamed" }),
      deleteCollection(demoCollectionId),
      setCollectionFavorite(demoCollectionId, true),
    ]);

    for (const result of results) expect(result).toMatchObject({ success: false, error: "Collection not found." });
    for (const mock of [mockUpdate, mockDelete, mockSetFavorite]) {
      expect(mock.mock.calls[0][0]).toBe("user_1");
      expect(mock.mock.calls[0][1]).toBe(demoCollectionId);
    }
  });
});
