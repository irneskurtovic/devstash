import { describe, expect, it } from "vitest";

import {
  CODE_LANGUAGE_OPTIONS,
  PLAINTEXT_LANGUAGE,
  languageSelectOptions,
  languageSelectValue,
  toMonacoLanguage,
} from "./code-language";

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

describe("CODE_LANGUAGE_OPTIONS", () => {
  it("only lists languages that highlight", () => {
    for (const option of CODE_LANGUAGE_OPTIONS) {
      if (option.value === null) continue;
      expect(toMonacoLanguage(option.value)).not.toBe(PLAINTEXT_LANGUAGE);
    }
  });
});

describe("languageSelectValue", () => {
  it("returns null for empty languages", () => {
    for (const language of [null, undefined, "", "   "]) {
      expect(languageSelectValue(language)).toBeNull();
    }
  });

  it("matches listed languages case-insensitively", () => {
    expect(languageSelectValue(" TypeScript ")).toBe("typescript");
    expect(languageSelectValue("bash")).toBe("bash");
  });

  it("keeps unlisted languages as typed (trimmed)", () => {
    expect(languageSelectValue(" ts ")).toBe("ts");
  });
});

describe("languageSelectOptions", () => {
  it("returns the listed options for listed or empty languages", () => {
    expect(languageSelectOptions("python")).toEqual(CODE_LANGUAGE_OPTIONS);
    expect(languageSelectOptions("")).toEqual(CODE_LANGUAGE_OPTIONS);
  });

  it("appends an unlisted language as an extra option", () => {
    const options = languageSelectOptions("ts");
    expect(options).toHaveLength(CODE_LANGUAGE_OPTIONS.length + 1);
    expect(options.at(-1)).toEqual({ value: "ts", label: "ts" });
  });
});
