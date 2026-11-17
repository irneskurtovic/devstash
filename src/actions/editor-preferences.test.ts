import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { updateEditorPreferences } from "@/lib/db/editor-preferences";

import { saveEditorPreferences } from "./editor-preferences";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/editor-preferences", () => ({ updateEditorPreferences: vi.fn() }));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });
const mockUpdate = vi.mocked(updateEditorPreferences);

const preferences = { fontSize: 16, tabSize: 4, wordWrap: false, minimap: true, theme: "monokai" } as const;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  mockUpdate.mockReset();
});

describe("saveEditorPreferences", () => {
  it("rejects signed-out users", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(saveEditorPreferences(preferences)).resolves.toEqual({
      success: false,
      data: null,
      error: "You're not signed in.",
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("rejects invalid input without saving", async () => {
    signedIn();
    await expect(saveEditorPreferences({ ...preferences, theme: "light" })).resolves.toEqual({
      success: false,
      data: null,
      error: "Choose a theme from the list.",
    });
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("saves for the signed-in user and returns the preferences", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(preferences);
    await expect(saveEditorPreferences({ ...preferences, extra: true })).resolves.toEqual({
      success: true,
      data: preferences,
      error: null,
    });
    expect(mockUpdate).toHaveBeenCalledWith("user_1", preferences);
  });

  it("reports a missing account", async () => {
    signedIn();
    mockUpdate.mockResolvedValue(null);
    await expect(saveEditorPreferences(preferences)).resolves.toEqual({
      success: false,
      data: null,
      error: "Your account could not be found.",
    });
  });

  it("returns a friendly error when saving fails", async () => {
    signedIn();
    mockUpdate.mockRejectedValue(new Error("db down"));
    await expect(saveEditorPreferences(preferences)).resolves.toEqual({
      success: false,
      data: null,
      error: "Couldn't save your editor settings. Please try again.",
    });
  });
});
