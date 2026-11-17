import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchItemCopyText, fetchItemDetail, getItemCopyText, parseItemDetail } from "@/lib/item-detail";
import type { ItemDetailJson } from "@/types/item";

const json: ItemDetailJson = {
  id: "item_1",
  title: "useAuth hook",
  description: null,
  isFavorite: true,
  isPinned: false,
  createdAt: "2026-01-15T10:00:00.000Z",
  updatedAt: "2026-02-01T12:30:00.000Z",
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
  collections: [{ id: "col_1", name: "React Patterns" }],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("parseItemDetail", () => {
  it("restores date fields", () => {
    const item = parseItemDetail(json);
    expect(item.createdAt).toEqual(new Date("2026-01-15T10:00:00.000Z"));
    expect(item.updatedAt).toEqual(new Date("2026-02-01T12:30:00.000Z"));
    expect(item.lastUsedAt).toBeNull();
  });

  it("parses lastUsedAt when set", () => {
    const item = parseItemDetail({ ...json, lastUsedAt: "2026-03-01T00:00:00.000Z" });
    expect(item.lastUsedAt).toEqual(new Date("2026-03-01T00:00:00.000Z"));
  });

  it("keeps the other fields", () => {
    const item = parseItemDetail(json);
    expect(item.title).toBe("useAuth hook");
    expect(item.collections).toEqual([{ id: "col_1", name: "React Patterns" }]);
  });
});

describe("getItemCopyText", () => {
  const base = { content: "text", url: "https://example.com", fileUrl: "https://files.example.com/a.pdf" };

  it("copies text content for TEXT items", () => {
    expect(getItemCopyText({ ...base, contentType: "TEXT" })).toBe("text");
  });

  it("copies the link for URL items", () => {
    expect(getItemCopyText({ ...base, contentType: "URL" })).toBe("https://example.com");
  });

  it("copies the file URL for FILE items", () => {
    expect(getItemCopyText({ ...base, contentType: "FILE" })).toBe("https://files.example.com/a.pdf");
  });

  it("resolves app file paths against the origin", () => {
    const item = { ...base, contentType: "FILE" as const, fileUrl: "/api/items/item_1/download" };
    expect(getItemCopyText(item, "http://localhost:3000")).toBe("http://localhost:3000/api/items/item_1/download");
  });

  it("leaves text content and links unchanged when an origin is given", () => {
    const origin = "http://localhost:3000";
    expect(getItemCopyText({ ...base, content: "npm run dev", contentType: "TEXT" }, origin)).toBe("npm run dev");
    expect(getItemCopyText({ ...base, contentType: "URL" }, origin)).toBe("https://example.com");
  });

  it("returns null when there is nothing to copy", () => {
    expect(getItemCopyText({ contentType: "TEXT", content: null, url: null, fileUrl: null })).toBeNull();
  });
});

describe("fetchItemDetail", () => {
  function stubFetch(status: number, body: unknown) {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  it("requests the item and parses it", async () => {
    const fetchMock = stubFetch(200, { success: true, data: json, error: null });
    const item = await fetchItemDetail("item_1");
    expect(fetchMock).toHaveBeenCalledWith("/api/items/item_1", { signal: undefined });
    expect(item.createdAt).toBeInstanceOf(Date);
  });

  it("encodes the id", async () => {
    const fetchMock = stubFetch(200, { success: true, data: json, error: null });
    await fetchItemDetail("a/b");
    expect(fetchMock.mock.calls[0][0]).toBe("/api/items/a%2Fb");
  });

  it("throws the API error message", async () => {
    stubFetch(404, { success: false, data: null, error: "Item not found" });
    await expect(fetchItemDetail("missing")).rejects.toThrow("Item not found");
  });

  it("throws a fallback message for non-JSON responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("oops", { status: 500 })));
    await expect(fetchItemDetail("item_1")).rejects.toThrow("Could not load this item.");
  });
});

describe("fetchItemCopyText", () => {
  const origin = "http://localhost:3000";

  function stubItem(data: ItemDetailJson) {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, data, error: null }))));
  }

  it("returns text content for TEXT items", async () => {
    stubItem(json);
    await expect(fetchItemCopyText("item_1", origin)).resolves.toBe("export function useAuth() {}");
  });

  it("returns the absolute download link for FILE items", async () => {
    stubItem({ ...json, contentType: "FILE", content: null, fileUrl: "/api/items/item_1/download" });
    await expect(fetchItemCopyText("item_1", origin)).resolves.toBe(`${origin}/api/items/item_1/download`);
  });

  it("returns null when the item has nothing to copy", async () => {
    stubItem({ ...json, content: null });
    await expect(fetchItemCopyText("item_1", origin)).resolves.toBeNull();
  });

  it("rejects when the item can't be loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: false, data: null, error: "Item not found" }), { status: 404 })));
    await expect(fetchItemCopyText("missing", origin)).rejects.toThrow("Item not found");
  });
});
