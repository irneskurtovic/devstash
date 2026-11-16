import { describe, expect, it } from "vitest";

import { updateItemSchema } from "./items";

const valid = { title: "useAuth hook", tags: ["react"] };

describe("updateItemSchema", () => {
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
});
