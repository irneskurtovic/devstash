import { describe, expect, it } from "vitest";

import { AI_CONTENT_LIMIT, truncateContent } from "./prompt";
import { formatTagPrompt, parseTagSuggestions } from "./tags";

describe("truncateContent", () => {
  it("keeps short content and cuts long content with a marker", () => {
    expect(truncateContent("short")).toBe("short");
    const long = "a".repeat(AI_CONTENT_LIMIT + 10);
    expect(truncateContent(long)).toBe(`${"a".repeat(AI_CONTENT_LIMIT)}\n…[truncated]`);
  });
});

describe("formatTagPrompt", () => {
  it("wraps non-empty fields in delimiters and truncates content", () => {
    const prompt = formatTagPrompt({
      typeName: "snippet",
      title: "useDebounce",
      description: "  ",
      content: "x".repeat(AI_CONTENT_LIMIT + 1),
      tags: ["react", "hooks"],
    });
    expect(prompt.toLowerCase()).toContain("json"); // required by json_object mode
    expect(prompt).toContain("<item_type>\nsnippet\n</item_type>");
    expect(prompt).toContain("<item_title>\nuseDebounce\n</item_title>");
    expect(prompt).toContain("<existing_tags>\nreact, hooks\n</existing_tags>");
    expect(prompt).not.toContain("item_description");
    expect(prompt).not.toContain("item_url");
    expect(prompt).toContain("…[truncated]");
  });
});

describe("parseTagSuggestions", () => {
  it("accepts an object with tags or a bare array", () => {
    expect(parseTagSuggestions('{"tags": ["react", "hooks"]}', [])).toEqual(["react", "hooks"]);
    expect(parseTagSuggestions('["react", "hooks"]', [])).toEqual(["react", "hooks"]);
  });

  it("trims, lowercases, dedupes and drops long or existing tags", () => {
    const long = "x".repeat(51);
    const text = JSON.stringify({ tags: [" React ", "react", "", long, "Auth", "Hooks"] });
    expect(parseTagSuggestions(text, ["hooks"])).toEqual(["react", "auth"]);
  });

  it("returns at most 5 tags", () => {
    expect(parseTagSuggestions('["a","b","c","d","e","f"]', [])).toHaveLength(5);
  });

  it("returns null for invalid JSON or shapes", () => {
    expect(parseTagSuggestions("not json", [])).toBeNull();
    expect(parseTagSuggestions('{"labels": ["a"]}', [])).toBeNull();
    expect(parseTagSuggestions("[1, 2]", [])).toBeNull();
    expect(parseTagSuggestions("[]", [])).toBeNull();
    expect(parseTagSuggestions("null", [])).toBeNull();
  });
});
