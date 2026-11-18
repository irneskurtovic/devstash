import { describe, expect, it } from "vitest";

import { aiDescriptionSchema, autoTagsSchema } from "./ai";

describe("autoTagsSchema", () => {
  it("requires a title", () => {
    const result = autoTagsSchema.safeParse({ title: "  " });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Add a title first");
  });
});

describe("aiDescriptionSchema", () => {
  it("accepts a title or a file name", () => {
    expect(aiDescriptionSchema.safeParse({ title: "Hook" }).success).toBe(true);
    expect(aiDescriptionSchema.safeParse({ title: "", fileName: "report.pdf" }).success).toBe(true);
  });

  it("requires a title or a file name", () => {
    const result = aiDescriptionSchema.safeParse({ title: "  ", fileName: " ", content: "x" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({ message: "Add a title first", path: ["title"] });
  });

  it("defaults tags to an empty list and enforces the content limit", () => {
    expect(aiDescriptionSchema.parse({ title: "Hook" }).tags).toEqual([]);
    expect(aiDescriptionSchema.safeParse({ title: "Hook", content: "x".repeat(100_001) }).success).toBe(false);
  });
});
