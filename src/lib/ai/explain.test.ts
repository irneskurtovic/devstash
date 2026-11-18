import { describe, expect, it } from "vitest";

import { EXPLAIN_CODE_LIMIT, formatExplainPrompt, parseExplanation } from "./explain";

describe("formatExplainPrompt", () => {
  it("asks for a snippet or command explanation with delimited fields", () => {
    const prompt = formatExplainPrompt({ typeName: "snippet", title: "useDebounce", language: "ts", content: "const x = 1;" });
    expect(prompt).toMatch(/^Explain this code snippet\./);
    expect(prompt).toContain("<item_title>\nuseDebounce\n</item_title>");
    expect(prompt).toContain("<item_language>\nts\n</item_language>");
    expect(prompt).toContain("<item_content>\nconst x = 1;\n</item_content>");

    expect(formatExplainPrompt({ typeName: "command", content: "ls -la" })).toMatch(/^Explain this terminal command\./);
  });

  it("skips empty fields", () => {
    const prompt = formatExplainPrompt({ typeName: "command", title: "", language: null, content: "ls" });
    expect(prompt).not.toContain("<item_title>");
    expect(prompt).not.toContain("<item_language>");
  });

  it("sends at most 6,000 characters of code", () => {
    const prompt = formatExplainPrompt({ typeName: "snippet", content: "y".repeat(10_000) });
    expect(prompt).toContain("y".repeat(EXPLAIN_CODE_LIMIT));
    expect(prompt).not.toContain("y".repeat(EXPLAIN_CODE_LIMIT + 1));
    expect(prompt).toContain("…[truncated]");
  });
});

describe("parseExplanation", () => {
  it("trims the markdown and keeps its line breaks", () => {
    expect(parseExplanation("\n  Runs `ls`.\n\n- lists files  \n")).toBe("Runs `ls`.\n\n- lists files");
  });

  it("returns null for empty output", () => {
    expect(parseExplanation("  \n ")).toBeNull();
  });
});
