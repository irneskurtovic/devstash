import { describe, expect, it } from "vitest";

import { fileKind } from "@/lib/file-kinds";

describe("fileKind", () => {
  it("maps known extensions to their kind", () => {
    expect(fileKind("report.pdf")).toBe("pdf");
    expect(fileKind("notes.txt")).toBe("text");
    expect(fileKind("README.md")).toBe("markdown");
    expect(fileKind("package.json")).toBe("code");
    expect(fileKind("feed.xml")).toBe("code");
    expect(fileKind("data.csv")).toBe("spreadsheet");
    expect(fileKind("docker-compose.yml")).toBe("config");
    expect(fileKind("pyproject.toml")).toBe("config");
    expect(fileKind("logo.svg")).toBe("image");
  });

  it("ignores extension case", () => {
    expect(fileKind("Report.PDF")).toBe("pdf");
    expect(fileKind("Config.YAML")).toBe("config");
  });

  it("uses the last extension", () => {
    expect(fileKind("backup.json.txt")).toBe("text");
  });

  it("returns other for unknown, missing or empty names", () => {
    expect(fileKind("archive.zip")).toBe("other");
    expect(fileKind("Makefile")).toBe("other");
    expect(fileKind(".env")).toBe("other");
    expect(fileKind("")).toBe("other");
    expect(fileKind(null)).toBe("other");
    expect(fileKind(undefined)).toBe("other");
  });
});
