import { describe, expect, it } from "vitest";

import { PLAINTEXT_LANGUAGE, toMonacoLanguage } from "./code-language";

describe("toMonacoLanguage", () => {
  it("maps common aliases to Monaco ids", () => {
    expect(toMonacoLanguage("ts")).toBe("typescript");
    expect(toMonacoLanguage("tsx")).toBe("typescript");
    expect(toMonacoLanguage("js")).toBe("javascript");
    expect(toMonacoLanguage("sh")).toBe("shell");
    expect(toMonacoLanguage("bash")).toBe("shell");
    expect(toMonacoLanguage("zsh")).toBe("shell");
    expect(toMonacoLanguage("py")).toBe("python");
    expect(toMonacoLanguage("yml")).toBe("yaml");
    expect(toMonacoLanguage("docker")).toBe("dockerfile");
  });

  it("ignores case and surrounding whitespace", () => {
    expect(toMonacoLanguage("  TypeScript ")).toBe("typescript");
    expect(toMonacoLanguage("BASH")).toBe("shell");
  });

  it("falls back to plaintext for empty or unknown languages", () => {
    for (const language of [null, undefined, "", "   ", "brainfuck"]) {
      expect(toMonacoLanguage(language)).toBe(PLAINTEXT_LANGUAGE);
    }
  });
});
