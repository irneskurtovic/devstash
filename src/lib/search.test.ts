import { describe, expect, it } from "vitest";

import { SEARCH_LIMITS, contentPreview, matchScore, searchPalette, searchTerms } from "@/lib/search";
import type { SearchCollection, SearchData, SearchItem } from "@/types/search";

function item(overrides: Partial<SearchItem> & { id: string; title: string }): SearchItem {
  return {
    description: null,
    isFavorite: false,
    isPinned: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    lastUsedAt: null,
    type: { id: "system_snippet", name: "snippet", icon: "Code", color: "#3b82f6" },
    tags: [],
    fileName: null,
    fileSize: null,
    preview: null,
    ...overrides,
  };
}

function collection(id: string, name: string, itemCount = 0): SearchCollection {
  return { id, name, itemCount };
}

const ids = (entries: { id: string }[]) => entries.map(({ id }) => id);

describe("contentPreview", () => {
  it("collapses whitespace and trims", () => {
    expect(contentPreview("  docker   compose\n\tup -d  ")).toBe("docker compose up -d");
  });

  it("returns null for empty or blank text", () => {
    expect(contentPreview(null)).toBeNull();
    expect(contentPreview(undefined)).toBeNull();
    expect(contentPreview(" \n ")).toBeNull();
  });

  it("truncates long text with an ellipsis within the limit", () => {
    const preview = contentPreview("a".repeat(50), 10);
    expect(preview).toBe(`${"a".repeat(9)}…`);
    expect(preview).toHaveLength(10);
  });

  it("keeps text that fits exactly", () => {
    expect(contentPreview("abcde", 5)).toBe("abcde");
  });
});

describe("matchScore", () => {
  it("is case-insensitive", () => {
    expect(matchScore("REACT", "react hooks")).toBeGreaterThan(0);
  });

  it("ranks word-start substrings above mid-word ones", () => {
    expect(matchScore("hook", "use hook")).toBeGreaterThan(matchScore("hook", "usehook"));
  });

  it("ranks earlier substrings higher", () => {
    expect(matchScore("hook", "hook later")).toBeGreaterThan(matchScore("hook", "a later hook"));
  });

  it("only matches subsequences when fuzzy", () => {
    expect(matchScore("dkr", "docker")).toBe(0);
    expect(matchScore("dkr", "docker", true)).toBeGreaterThan(0);
  });

  it("scores fuzzy matches below any substring match", () => {
    expect(matchScore("dkr", "docker", true)).toBeLessThan(100);
    expect(matchScore("ker", "docker")).toBeGreaterThanOrEqual(100);
  });

  it("returns 0 when characters are missing or out of order", () => {
    expect(matchScore("xyz", "docker", true)).toBe(0);
    expect(matchScore("rd", "docker", true)).toBe(0);
  });

  it("returns 0 for empty text", () => {
    expect(matchScore("a", "")).toBe(0);
  });
});

describe("searchTerms", () => {
  it("splits on whitespace and drops empties", () => {
    expect(searchTerms("  react   hook ")).toEqual(["react", "hook"]);
    expect(searchTerms("   ")).toEqual([]);
  });
});

describe("searchPalette", () => {
  const data: SearchData = {
    items: [
      item({ id: "i1", title: "useDebounce hook", tags: ["react"] }),
      item({
        id: "i2",
        title: "Compose up",
        type: { id: "system_command", name: "command", icon: "Terminal", color: "#f97316" },
        preview: "docker compose up -d",
      }),
      item({ id: "i3", title: "Prompt for reviews", description: "Code review helper" }),
      item({ id: "i4", title: "React patterns notes" }),
    ],
    collections: [collection("c1", "React Patterns", 4), collection("c2", "DevOps", 2)],
  };

  it("returns the most recent entries for an empty query", () => {
    const results = searchPalette(data, "  ");
    expect(ids(results.items)).toEqual(["i1", "i2", "i3", "i4"]);
    expect(ids(results.collections)).toEqual(["c1", "c2"]);
  });

  it("caps empty-query results", () => {
    const many: SearchData = {
      items: Array.from({ length: 20 }, (_, i) => item({ id: `i${i}`, title: `Item ${i}` })),
      collections: Array.from({ length: 20 }, (_, i) => collection(`c${i}`, `Collection ${i}`)),
    };
    const results = searchPalette(many, "");
    expect(results.items).toHaveLength(SEARCH_LIMITS.emptyItems);
    expect(results.collections).toHaveLength(SEARCH_LIMITS.emptyCollections);
  });

  it("caps query results", () => {
    const many: SearchData = {
      items: Array.from({ length: 50 }, (_, i) => item({ id: `i${i}`, title: `Item ${i}` })),
      collections: [],
    };
    expect(searchPalette(many, "item").items).toHaveLength(SEARCH_LIMITS.items);
  });

  it("matches titles fuzzily", () => {
    expect(ids(searchPalette(data, "usdbnc").items)).toEqual(["i1"]);
  });

  it("matches content previews, tags, descriptions and type names", () => {
    expect(ids(searchPalette(data, "docker").items)).toEqual(["i2"]);
    expect(ids(searchPalette(data, "review helper").items)).toEqual(["i3"]);
    expect(ids(searchPalette(data, "command").items)).toEqual(["i2"]);
  });

  it("ranks title matches above tag matches", () => {
    expect(ids(searchPalette(data, "react").items)).toEqual(["i4", "i1"]);
  });

  it("requires every term to match", () => {
    expect(ids(searchPalette(data, "react notes").items)).toEqual(["i4"]);
    expect(searchPalette(data, "react kubernetes").items).toEqual([]);
  });

  it("does not fuzzy-match long content", () => {
    expect(searchPalette(data, "dkcmp").items).toEqual([]);
  });

  it("searches collection names", () => {
    expect(ids(searchPalette(data, "devops").collections)).toEqual(["c2"]);
    expect(ids(searchPalette(data, "rct ptn").collections)).toEqual(["c1"]);
  });

  it("returns empty groups when nothing matches", () => {
    expect(searchPalette(data, "zzz")).toEqual({ items: [], collections: [] });
  });
});
