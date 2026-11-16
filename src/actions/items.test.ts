import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { updateItem as updateItemRecord } from "@/lib/db/items";
import type { ItemDetail } from "@/types/item";

import { updateItem } from "./items";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/items", () => ({ updateItem: vi.fn() }));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockUpdate = vi.mocked(updateItemRecord);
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
    expect(mockUpdate).toHaveBeenCalledWith("item_1", {
      title: "New title",
      description: null,
      tags: ["react", "hooks"],
      content: "code",
      language: "ts",
      url: null,
    });
    expect(result).toEqual({ success: true, data: updated, error: null });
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
