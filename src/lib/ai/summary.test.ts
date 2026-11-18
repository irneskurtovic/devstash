import { describe, expect, it } from "vitest";

import { formatSummaryPrompt, parseSummary } from "./summary";

describe("formatSummaryPrompt", () => {
  it("includes the filled fields as delimited blocks and skips empty ones", () => {
    const prompt = formatSummaryPrompt({
      typeName: "snippet",
      title: "useDebounce hook",
      content: "const x = 1;",
      language: "typescript",
      url: "",
      fileName: null,
      tags: ["react", "hooks"],
    });
    expect(prompt).toMatch(/^Write a 1-2 sentence description/);
    expect(prompt).toContain("<item_title>\nuseDebounce hook\n</item_title>");
    expect(prompt).toContain("<item_language>\ntypescript\n</item_language>");
    expect(prompt).toContain("<item_tags>\nreact, hooks\n</item_tags>");
    expect(prompt).not.toContain("<item_url>");
    expect(prompt).not.toContain("<item_file_name>");
  });

  it("works with only a file name", () => {
    const prompt = formatSummaryPrompt({ typeName: "file", fileName: "report.pdf", tags: [] });
    expect(prompt).toContain("<item_file_name>\nreport.pdf\n</item_file_name>");
    expect(prompt).not.toContain("<item_title>");
  });

  it("sends at most 2,000 characters of content", () => {
    const prompt = formatSummaryPrompt({ title: "Long", content: "y".repeat(5_000), tags: [] });
    expect(prompt).toContain("y".repeat(2_000));
    expect(prompt).not.toContain("y".repeat(2_001));
  });
});

describe("parseSummary", () => {
  it("trims and collapses whitespace into one paragraph", () => {
    expect(parseSummary("  Debounces a value.\n\nUseful for search inputs.  ")).toBe(
      "Debounces a value. Useful for search inputs.",
    );
  });

  it("strips wrapping quotes and a lead-in label", () => {
    expect(parseSummary('"Debounces a value."')).toBe("Debounces a value.");
    expect(parseSummary("Description: Debounces a value.")).toBe("Debounces a value.");
  });

  it("returns null for empty replies", () => {
    expect(parseSummary("")).toBeNull();
    expect(parseSummary('  ""  ')).toBeNull();
  });

  it("caps the result at the Description limit", () => {
    expect(parseSummary("a".repeat(3_000))).toHaveLength(2_000);
  });
});
