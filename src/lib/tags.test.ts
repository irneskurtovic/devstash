import { describe, expect, it } from "vitest";

import { parseTags } from "./tags";

describe("parseTags", () => {
  it("splits on commas and trims", () => {
    expect(parseTags("react, hooks ,auth")).toEqual(["react", "hooks", "auth"]);
  });

  it("drops empty entries", () => {
    expect(parseTags(" , react,,  ,hooks, ")).toEqual(["react", "hooks"]);
  });

  it("removes duplicates, keeping the first occurrence", () => {
    expect(parseTags("react, hooks, react")).toEqual(["react", "hooks"]);
  });

  it("returns an empty list for blank input", () => {
    expect(parseTags("")).toEqual([]);
    expect(parseTags("   ")).toEqual([]);
  });
});
