import { describe, expect, it } from "vitest";

import { ITEM_FIELD_LIMITS, createItemSchema, updateItemSchema } from "./items";

const valid = { title: "useAuth hook", tags: ["react"] };

describe("updateItemSchema", () => {
  it("trims and dedupes collection ids, defaulting to none", () => {
    expect(updateItemSchema.parse(valid).collectionIds).toEqual([]);
    expect(updateItemSchema.parse({ ...valid, collectionIds: [" col_1 ", "col_2", "col_1"] }).collectionIds).toEqual([
      "col_1",
      "col_2",
    ]);
    expect(updateItemSchema.safeParse({ ...valid, collectionIds: ["  "] }).success).toBe(false);
  });

  it("limits the number of collections", () => {
    const ids = Array.from({ length: ITEM_FIELD_LIMITS.collections + 1 }, (_, i) => `col_${i}`);
    const result = updateItemSchema.safeParse({ ...valid, collectionIds: ids });
    expect(result.error?.issues[0]).toMatchObject({ path: ["collectionIds"] });
  });

  it("trims the title and requires it", () => {
    expect(updateItemSchema.parse({ ...valid, title: "  Hook  " }).title).toBe("Hook");
    const result = updateItemSchema.safeParse({ ...valid, title: "   " });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Title is required");
  });

  it("turns missing or blank optional fields into null", () => {
    expect(updateItemSchema.parse(valid)).toEqual({
      title: "useAuth hook",
      description: null,
      content: null,
      url: null,
      language: null,
      tags: ["react"],
      collectionIds: [],
    });
    const blank = updateItemSchema.parse({ ...valid, description: "  ", content: " \n ", url: "", language: "" });
    expect(blank).toMatchObject({ description: null, content: null, url: null, language: null });
  });

  it("trims description and language", () => {
    const data = updateItemSchema.parse({ ...valid, description: " Auth hook ", language: " ts " });
    expect(data.description).toBe("Auth hook");
    expect(data.language).toBe("ts");
  });

  it("keeps content whitespace such as indentation", () => {
    const content = "  if (x) {\n    return y;\n  }\n";
    expect(updateItemSchema.parse({ ...valid, content }).content).toBe(content);
  });

  it("accepts http and https URLs", () => {
    expect(updateItemSchema.parse({ ...valid, url: " https://lucide.dev/icons " }).url).toBe("https://lucide.dev/icons");
    expect(updateItemSchema.parse({ ...valid, url: "http://localhost:3000" }).url).toBe("http://localhost:3000");
  });

  it("rejects invalid and non-http URLs", () => {
    for (const url of ["not a url", "javascript:alert(1)", "ftp://example.com/file"]) {
      const result = updateItemSchema.safeParse({ ...valid, url });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.path).toEqual(["url"]);
    }
  });

  it("trims tags, rejects empty ones and removes duplicates", () => {
    expect(updateItemSchema.parse({ ...valid, tags: [" react ", "hooks", "react"] }).tags).toEqual(["react", "hooks"]);
    expect(updateItemSchema.safeParse({ ...valid, tags: ["react", "  "] }).success).toBe(false);
  });

  it("accepts an empty tag list", () => {
    expect(updateItemSchema.parse({ ...valid, tags: [] }).tags).toEqual([]);
  });

  it("accepts fields at their length limits", () => {
    const atLimit = {
      title: "t".repeat(ITEM_FIELD_LIMITS.title),
      description: "d".repeat(ITEM_FIELD_LIMITS.description),
      content: "c".repeat(ITEM_FIELD_LIMITS.content),
      language: "l".repeat(ITEM_FIELD_LIMITS.language),
      url: `https://example.com/${"u".repeat(ITEM_FIELD_LIMITS.url - 20)}`,
      tags: Array.from({ length: ITEM_FIELD_LIMITS.tags }, (_, i) => `${i}`.padEnd(ITEM_FIELD_LIMITS.tagLength, "x")),
    };
    expect(updateItemSchema.safeParse(atLimit).success).toBe(true);
  });

  it("rejects fields over their length limits with a per-field message", () => {
    const cases = [
      ["title", "t".repeat(ITEM_FIELD_LIMITS.title + 1), "Title must be at most 200 characters"],
      ["description", "d".repeat(ITEM_FIELD_LIMITS.description + 1), "Description must be at most 2,000 characters"],
      ["content", "c".repeat(ITEM_FIELD_LIMITS.content + 1), "Content must be at most 100,000 characters"],
      ["language", "l".repeat(ITEM_FIELD_LIMITS.language + 1), "Language must be at most 50 characters"],
      ["url", `https://example.com/${"u".repeat(ITEM_FIELD_LIMITS.url)}`, "URL must be at most 2,048 characters"],
    ] as const;
    for (const [field, value, message] of cases) {
      const result = updateItemSchema.safeParse({ ...valid, [field]: value });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]).toMatchObject({ path: [field], message });
    }
  });

  it("limits the number and length of tags", () => {
    const longTag = updateItemSchema.safeParse({ ...valid, tags: ["x".repeat(ITEM_FIELD_LIMITS.tagLength + 1)] });
    expect(longTag.error?.issues[0]).toMatchObject({ path: ["tags", 0], message: "Each tag must be at most 50 characters" });

    const tooMany = Array.from({ length: ITEM_FIELD_LIMITS.tags + 1 }, (_, i) => `tag${i}`);
    const result = updateItemSchema.safeParse({ ...valid, tags: tooMany });
    expect(result.error?.issues[0]).toMatchObject({ path: ["tags"], message: "Use at most 20 tags" });
  });

  it("counts tags after removing duplicates", () => {
    const repeated = Array.from({ length: ITEM_FIELD_LIMITS.tags + 5 }, () => "react");
    expect(updateItemSchema.parse({ ...valid, tags: repeated }).tags).toEqual(["react"]);
  });
});

describe("createItemSchema", () => {
  const base = { typeName: "snippet", title: "useAuth hook", tags: [] };

  it("accepts the creatable types", () => {
    for (const typeName of ["snippet", "prompt", "command", "note"]) {
      expect(createItemSchema.safeParse({ ...base, typeName }).success).toBe(true);
    }
    expect(createItemSchema.safeParse({ ...base, typeName: "link", url: "https://example.com" }).success).toBe(true);
  });

  it("requires an uploaded file key for file and image items", () => {
    for (const typeName of ["file", "image"]) {
      const missing = createItemSchema.safeParse({ ...base, typeName, fileKey: "  " });
      expect(missing.success).toBe(false);
      expect(missing.error?.issues[0]).toMatchObject({ path: ["fileKey"], message: "Upload a file first" });
      const parsed = createItemSchema.parse({ ...base, typeName, fileKey: "users/u/k.png" });
      expect(parsed.fileKey).toBe("users/u/k.png");
    }
  });

  it("defaults fileKey to null for other types", () => {
    expect(createItemSchema.parse(base).fileKey).toBeNull();
  });

  it("rejects unknown types", () => {
    for (const typeName of ["video", "widget"]) {
      const result = createItemSchema.safeParse({ ...base, typeName });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.path).toEqual(["typeName"]);
    }
  });

  it("requires a URL for links", () => {
    for (const url of [undefined, "", "   "]) {
      const result = createItemSchema.safeParse({ ...base, typeName: "link", url });
      expect(result.success).toBe(false);
      expect(result.error?.issues).toEqual([expect.objectContaining({ path: ["url"], message: "URL is required" })]);
    }
  });

  it("does not require a URL for other types", () => {
    expect(createItemSchema.parse(base).url).toBeNull();
  });

  it("applies the shared field rules", () => {
    const result = createItemSchema.safeParse({ ...base, title: " ", typeName: "link", url: "ftp://x" });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((issue) => issue.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["title", "url"]));
  });
});
