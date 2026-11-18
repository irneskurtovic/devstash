import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { ownsCollections } from "@/lib/db/collections";
import {
  createItem as createItemRecord,
  deleteItem as deleteItemRecord,
  isFileKeyInUse,
  setItemFavorite as setItemFavoriteRecord,
  setItemPinned as setItemPinnedRecord,
  updateItem as updateItemRecord,
} from "@/lib/db/items";
import { isProUser } from "@/lib/db/plan";
import { deleteFile, getFileInfo } from "@/lib/r2";
import { canCreateItem } from "@/lib/usage";
import type { ItemDetail } from "@/types/item";

import { createItem, deleteItem, setItemFavorite, toggleItemPin, updateItem } from "./items";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/items", () => ({
  createItem: vi.fn(),
  updateItem: vi.fn(),
  deleteItem: vi.fn(),
  isFileKeyInUse: vi.fn(),
  setItemFavorite: vi.fn(),
  setItemPinned: vi.fn(),
}));
vi.mock("@/lib/db/collections", () => ({ ownsCollections: vi.fn() }));
vi.mock("@/lib/db/plan", () => ({ isProUser: vi.fn() }));
vi.mock("@/lib/usage", () => ({ canCreateItem: vi.fn() }));
vi.mock("@/lib/r2", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/r2")>()),
  getFileInfo: vi.fn(),
  deleteFile: vi.fn(),
}));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockUpdate = vi.mocked(updateItemRecord);
const mockDelete = vi.mocked(deleteItemRecord);
const mockCreate = vi.mocked(createItemRecord);
const mockKeyInUse = vi.mocked(isFileKeyInUse);
const mockFileInfo = vi.mocked(getFileInfo);
const mockDeleteFile = vi.mocked(deleteFile);
const mockSetFavorite = vi.mocked(setItemFavoriteRecord);
const mockSetPinned = vi.mocked(setItemPinnedRecord);
const mockOwnsCollections = vi.mocked(ownsCollections);
const mockIsPro = vi.mocked(isProUser);
const mockCanCreate = vi.mocked(canCreateItem);
const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });

const input = { title: " New title ", description: "", tags: ["react", "hooks"], content: "code", language: "ts", url: null };

const updated = { id: "item_1", title: "New title" } as ItemDetail;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("updateItem action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await updateItem("item_1", input);
    expect(result).toMatchObject({ success: false, data: null, error: "You're not signed in." });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("returns validation errors per field", async () => {
    signedIn();
    const result = await updateItem("item_1", { ...input, title: "  ", url: "nope" });
    expect(result.success).toBe(false);
    expect(result.error).toBe("Title is required");
    expect(result.fieldErrors).toEqual({ title: "Title is required", url: "Enter a valid http(s) URL" });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("rejects an empty item id", async () => {
    signedIn();
    const result = await updateItem("", input);
    expect(result).toMatchObject({ success: false, error: "Item not found." });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("saves the parsed data and returns the updated item", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(updated);
    const result = await updateItem("item_1", input);
    expect(mockUpdate).toHaveBeenCalledWith("user_1", "item_1", {
      title: "New title",
      description: null,
      tags: ["react", "hooks"],
      content: "code",
      language: "ts",
      url: null,
      collectionIds: [],
    });
    expect(result).toEqual({ success: true, data: updated, error: null });
  });

  it("saves chosen collections the user owns", async () => {
    signedIn();
    mockOwnsCollections.mockResolvedValue(true);
    mockUpdate.mockResolvedValue(updated);
    await updateItem("item_1", { ...input, collectionIds: ["col_1", "col_1", "col_2"] });
    expect(mockOwnsCollections).toHaveBeenCalledWith("user_1", ["col_1", "col_2"]);
    expect(mockUpdate.mock.calls[0][2].collectionIds).toEqual(["col_1", "col_2"]);
  });

  it("rejects collections that are unknown or not owned without saving", async () => {
    signedIn();
    mockOwnsCollections.mockResolvedValue(false);
    const result = await updateItem("item_1", { ...input, collectionIds: ["other_users_col"] });
    expect(result).toMatchObject({
      success: false,
      error: "One or more collections could not be found.",
      fieldErrors: { collectionIds: "One or more collections could not be found." },
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("skips the ownership check when no collections are chosen", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(updated);
    await updateItem("item_1", input);
    expect(mockOwnsCollections).not.toHaveBeenCalled();
  });

  it("returns not found when the item is missing or not owned", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(null);
    const result = await updateItem("other_item", input);
    expect(result).toMatchObject({ success: false, data: null, error: "Item not found." });
  });

  it("returns a generic error when the database fails", async () => {
    signedIn();
    mockUpdate.mockRejectedValue(new Error("connection lost"));
    const result = await updateItem("item_1", input);
    expect(result).toMatchObject({ success: false, data: null, error: "Couldn't save your changes. Please try again." });
  });
});

describe("deleteItem action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await deleteItem("item_1");
    expect(result).toEqual({ success: false, data: null, error: "You're not signed in." });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("rejects an empty id", async () => {
    signedIn();
    const result = await deleteItem("");
    expect(result).toEqual({ success: false, data: null, error: "Item not found." });
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("returns not found when the item is missing or not owned", async () => {
    signedIn();
    mockDelete.mockResolvedValue(null);
    const result = await deleteItem("other_users_item");
    expect(result).toEqual({ success: false, data: null, error: "Item not found." });
  });

  it("returns the deleted id on success", async () => {
    signedIn();
    mockDelete.mockResolvedValue({ fileKey: null });
    const result = await deleteItem("item_1");
    expect(mockDelete).toHaveBeenCalledWith("user_1", "item_1");
    expect(mockDeleteFile).not.toHaveBeenCalled();
    expect(result).toEqual({ success: true, data: { id: "item_1" }, error: null });
  });

  it("only deletes among the signed-in user's own items", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user_2" }, expires: "" });
    mockDelete.mockResolvedValue(null);
    const result = await deleteItem("item_1");
    expect(mockDelete).toHaveBeenCalledWith("user_2", "item_1");
    expect(result).toMatchObject({ success: false, error: "Item not found." });
  });

  it("deletes the item's file from R2", async () => {
    signedIn();
    mockDelete.mockResolvedValue({ fileKey: "users/user_1/key.pdf" });
    const result = await deleteItem("item_1");
    expect(mockDeleteFile).toHaveBeenCalledWith("users/user_1/key.pdf");
    expect(result.success).toBe(true);
  });

  it("still succeeds when removing the file from R2 fails", async () => {
    signedIn();
    mockDelete.mockResolvedValue({ fileKey: "users/user_1/key.pdf" });
    mockDeleteFile.mockRejectedValue(new Error("r2 down"));
    const result = await deleteItem("item_1");
    expect(result).toEqual({ success: true, data: { id: "item_1" }, error: null });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockDelete.mockRejectedValue(new Error("db down"));
    const result = await deleteItem("item_1");
    expect(result).toEqual({ success: false, data: null, error: "Couldn't delete the item. Please try again." });
  });
});

describe("createItem action", () => {
  const newItem = { typeName: "snippet" as const, title: " useAuth ", description: "", tags: ["react"], content: "code", language: "ts", url: null };

  beforeEach(() => {
    mockIsPro.mockResolvedValue(true);
    mockCanCreate.mockResolvedValue(true);
  });

  describe("plan limits", () => {
    it("rejects file and image items for Free users before checking the upload", async () => {
      signedIn();
      mockIsPro.mockResolvedValue(false);
      for (const typeName of ["file", "image"] as const) {
        const result = await createItem({ ...newItem, typeName, content: null, language: null, fileKey: "users/user_1/x.pdf" });
        expect(result).toMatchObject({ success: false, error: "File and image uploads require Pro." });
      }
      expect(mockIsPro).toHaveBeenCalledWith("user_1");
      expect(mockFileInfo).not.toHaveBeenCalled();
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects new items once a Free user reaches the item limit", async () => {
      signedIn();
      mockIsPro.mockResolvedValue(false);
      mockCanCreate.mockResolvedValue(false);
      const result = await createItem(newItem);
      expect(mockCanCreate).toHaveBeenCalledWith("user_1", false);
      expect(result).toMatchObject({
        success: false,
        error: "You've reached the Free limit of 50 items. Upgrade to Pro for unlimited items.",
      });
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("lets Free users under the limit create text items", async () => {
      signedIn();
      mockIsPro.mockResolvedValue(false);
      mockCreate.mockResolvedValue(updated);
      expect((await createItem(newItem)).success).toBe(true);
    });

    it("passes the Pro plan to the limit check", async () => {
      signedIn();
      mockCreate.mockResolvedValue(updated);
      await createItem(newItem);
      expect(mockCanCreate).toHaveBeenCalledWith("user_1", true);
    });
  });

  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await createItem(newItem);
    expect(result).toMatchObject({ success: false, data: null, error: "You're not signed in." });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input", async () => {
    signedIn();
    const result = await createItem({ ...newItem, typeName: "link", title: "", url: "" });
    expect(result.success).toBe(false);
    expect(result.fieldErrors).toEqual({ title: "Title is required", url: "URL is required" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("rejects types that can't be created", async () => {
    signedIn();
    const result = await createItem({ ...newItem, typeName: "video" as never });
    expect(result.success).toBe(false);
    expect(result.fieldErrors?.typeName).toBe("Choose an item type");
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("creates the item with parsed data", async () => {
    signedIn();
    mockCreate.mockResolvedValue(updated);
    const result = await createItem(newItem);
    expect(mockCreate).toHaveBeenCalledWith("user_1", {
      typeName: "snippet",
      title: "useAuth",
      description: null,
      tags: ["react"],
      content: "code",
      language: "ts",
      url: null,
      fileKey: null,
      collectionIds: [],
    }, undefined);
    expect(result).toEqual({ success: true, data: updated, error: null });
  });

  it("links the new item to collections the user owns", async () => {
    signedIn();
    mockOwnsCollections.mockResolvedValue(true);
    mockCreate.mockResolvedValue(updated);
    await createItem({ ...newItem, collectionIds: ["col_1"] });
    expect(mockOwnsCollections).toHaveBeenCalledWith("user_1", ["col_1"]);
    expect(mockCreate.mock.calls[0][1].collectionIds).toEqual(["col_1"]);
  });

  it("rejects collections that are unknown or not owned without creating", async () => {
    signedIn();
    mockOwnsCollections.mockResolvedValue(false);
    const result = await createItem({ ...newItem, collectionIds: ["other_users_col"] });
    expect(result.fieldErrors).toEqual({ collectionIds: "One or more collections could not be found." });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  describe("file and image items", () => {
    const key = "users/user_1/0b8a6c1e-3f2d-4a5b-9c7d-1e2f3a4b5c6d.pdf";
    const fileItem = { ...newItem, typeName: "file" as const, content: null, language: null, fileKey: key };

    it("requires an uploaded file", async () => {
      signedIn();
      const result = await createItem({ ...fileItem, fileKey: null });
      expect(result.fieldErrors?.fileKey).toBe("Upload a file first");
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("stores the size and name recorded in R2", async () => {
      signedIn();
      mockFileInfo.mockResolvedValue({ fileName: "spec.pdf", fileSize: 2048, contentType: "application/pdf", itemType: "file" });
      mockCreate.mockResolvedValue(updated);
      const result = await createItem(fileItem);
      expect(mockFileInfo).toHaveBeenCalledWith(key);
      expect(mockCreate).toHaveBeenCalledWith("user_1", expect.objectContaining({ typeName: "file", fileKey: key }), {
        key,
        fileName: "spec.pdf",
        fileSize: 2048,
      });
      expect(result.success).toBe(true);
    });

    it("rejects a key from another user's prefix without reading R2", async () => {
      mockAuth.mockResolvedValue({ user: { id: "user_2" }, expires: "" });
      const result = await createItem(fileItem);
      expect(result).toMatchObject({ success: false, error: "Upload not found. Please upload the file again." });
      expect(mockFileInfo).not.toHaveBeenCalled();
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects a missing upload or one uploaded as another type", async () => {
      signedIn();
      mockFileInfo.mockResolvedValue(null);
      expect((await createItem(fileItem)).success).toBe(false);

      mockFileInfo.mockResolvedValue({ fileName: "a.png", fileSize: 1, contentType: "image/png", itemType: "image" });
      expect((await createItem(fileItem)).success).toBe(false);
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects a key another item already uses", async () => {
      signedIn();
      mockKeyInUse.mockResolvedValueOnce(true);
      const result = await createItem(fileItem);
      expect(mockKeyInUse).toHaveBeenCalledWith(key);
      expect(result).toMatchObject({
        success: false,
        error: "Upload not found. Please upload the file again.",
        fieldErrors: { fileKey: "Upload not found. Please upload the file again." },
      });
      expect(mockFileInfo).not.toHaveBeenCalled();
      expect(mockCreate).not.toHaveBeenCalled();
    });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockCreate.mockRejectedValue(new Error("db down"));
    const result = await createItem(newItem);
    expect(result).toMatchObject({ success: false, data: null, error: "Couldn't create the item. Please try again." });
  });
});

describe("setItemFavorite action", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(setItemFavorite("item_1", true)).resolves.toEqual({
      success: false,
      data: null,
      error: "You're not signed in.",
    });
    expect(mockSetFavorite).not.toHaveBeenCalled();
  });

  it("rejects an empty id or a non-boolean value", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });
    await expect(setItemFavorite("", true)).resolves.toMatchObject({ success: false, error: "Item not found." });
    await expect(setItemFavorite("item_1", "yes" as unknown as boolean)).resolves.toMatchObject({
      success: false,
      error: "Item not found.",
    });
    expect(mockSetFavorite).not.toHaveBeenCalled();
  });

  it("sets the requested value and returns it", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });
    mockSetFavorite.mockResolvedValue(true);
    await expect(setItemFavorite("item_1", false)).resolves.toEqual({
      success: true,
      data: { id: "item_1", isFavorite: false },
      error: null,
    });
    expect(mockSetFavorite).toHaveBeenCalledWith("user_1", "item_1", false);
  });

  it("reports a missing or unowned item", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });
    mockSetFavorite.mockResolvedValue(false);
    await expect(setItemFavorite("other_item", true)).resolves.toMatchObject({ success: false, error: "Item not found." });
  });

  it("returns a friendly error when the database fails", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });
    mockSetFavorite.mockRejectedValue(new Error("db down"));
    await expect(setItemFavorite("item_1", true)).resolves.toEqual({
      success: false,
      data: null,
      error: "Couldn't update favorites. Please try again.",
    });
  });
});

describe("toggleItemPin action", () => {
  const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });

  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(toggleItemPin("item_1", true)).resolves.toEqual({
      success: false,
      data: null,
      error: "You're not signed in.",
    });
    expect(mockSetPinned).not.toHaveBeenCalled();
  });

  it("rejects an empty id or a non-boolean value", async () => {
    signedIn();
    await expect(toggleItemPin("", true)).resolves.toMatchObject({ success: false, error: "Item not found." });
    await expect(toggleItemPin("item_1", "on" as unknown as boolean)).resolves.toMatchObject({
      success: false,
      error: "Item not found.",
    });
    expect(mockSetPinned).not.toHaveBeenCalled();
  });

  it("sets the requested value and returns it", async () => {
    signedIn();
    mockSetPinned.mockResolvedValue(true);
    await expect(toggleItemPin("item_1", true)).resolves.toEqual({
      success: true,
      data: { id: "item_1", isPinned: true },
      error: null,
    });
    expect(mockSetPinned).toHaveBeenCalledWith("user_1", "item_1", true);
  });

  it("reports a missing or unowned item", async () => {
    signedIn();
    mockSetPinned.mockResolvedValue(false);
    await expect(toggleItemPin("other_item", false)).resolves.toMatchObject({ success: false, error: "Item not found." });
  });

  it("returns a friendly error when the database fails", async () => {
    signedIn();
    mockSetPinned.mockRejectedValue(new Error("db down"));
    await expect(toggleItemPin("item_1", true)).resolves.toEqual({
      success: false,
      data: null,
      error: "Couldn't update the pin. Please try again.",
    });
  });
});

// The /demo showcase is read-only: its items can be read by anyone, but every write is scoped to
// the session user, so guests (no session) and other users can never change demo-owned items.
describe("demo-owned items", () => {
  const demoItemId = "demo_item";

  it("are never written for signed-out guests", async () => {
    mockAuth.mockResolvedValue(null);
    const results = await Promise.all([
      updateItem(demoItemId, input),
      deleteItem(demoItemId),
      setItemFavorite(demoItemId, true),
      toggleItemPin(demoItemId, true),
    ]);
    for (const result of results) expect(result).toMatchObject({ success: false, error: "You're not signed in." });
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockSetFavorite).not.toHaveBeenCalled();
    expect(mockSetPinned).not.toHaveBeenCalled();
  });

  it("are only looked up among another signed-in user's own items, so they're not found", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(null);
    mockDelete.mockResolvedValue(null);
    mockSetFavorite.mockResolvedValue(false);
    mockSetPinned.mockResolvedValue(false);

    const results = await Promise.all([
      updateItem(demoItemId, input),
      deleteItem(demoItemId),
      setItemFavorite(demoItemId, true),
      toggleItemPin(demoItemId, true),
    ]);

    for (const result of results) expect(result).toMatchObject({ success: false, error: "Item not found." });
    for (const mock of [mockUpdate, mockDelete, mockSetFavorite, mockSetPinned]) {
      expect(mock.mock.calls[0][0]).toBe("user_1");
      expect(mock.mock.calls[0][1]).toBe(demoItemId);
    }
  });
});
