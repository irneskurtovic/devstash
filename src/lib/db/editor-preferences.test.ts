import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();
const updateMany = vi.fn();
vi.mock("@/lib/prisma", () => ({ prisma: { user: { findUnique, updateMany } } }));

const { getEditorPreferences, updateEditorPreferences } = await import("@/lib/db/editor-preferences");
const { DEFAULT_EDITOR_PREFERENCES } = await import("@/lib/constants/editor-preferences");

const preferences = { fontSize: 16, tabSize: 4, wordWrap: false, minimap: true, theme: "github-dark" } as const;

beforeEach(() => {
  findUnique.mockReset();
  updateMany.mockReset();
});

describe("getEditorPreferences", () => {
  it("reads the user's stored preferences", async () => {
    findUnique.mockResolvedValue({ editorPreferences: preferences });
    await expect(getEditorPreferences("user_1")).resolves.toEqual(preferences);
    expect(findUnique).toHaveBeenCalledWith({ where: { id: "user_1" }, select: { editorPreferences: true } });
  });

  it("returns the defaults when nothing is stored", async () => {
    findUnique.mockResolvedValue({ editorPreferences: null });
    await expect(getEditorPreferences("user_1")).resolves.toEqual(DEFAULT_EDITOR_PREFERENCES);
  });

  it("returns the defaults for a missing user", async () => {
    findUnique.mockResolvedValue(null);
    await expect(getEditorPreferences("user_1")).resolves.toEqual(DEFAULT_EDITOR_PREFERENCES);
  });
});

describe("updateEditorPreferences", () => {
  it("writes the preferences for that user only", async () => {
    updateMany.mockResolvedValue({ count: 1 });
    await expect(updateEditorPreferences("user_1", preferences)).resolves.toEqual(preferences);
    expect(updateMany).toHaveBeenCalledWith({ where: { id: "user_1" }, data: { editorPreferences: preferences } });
  });

  it("returns null when the user doesn't exist", async () => {
    updateMany.mockResolvedValue({ count: 0 });
    await expect(updateEditorPreferences("user_1", preferences)).resolves.toBeNull();
  });
});
