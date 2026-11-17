import { describe, expect, it } from "vitest";

import { getPageCount, pageHref, pageOffset, paginationRange, parsePageParam } from "@/lib/pagination";

describe("parsePageParam", () => {
  it("parses positive integers", () => {
    expect(parsePageParam("1")).toBe(1);
    expect(parsePageParam("12")).toBe(12);
  });

  it("uses the first value when the param repeats", () => {
    expect(parsePageParam(["3", "5"])).toBe(3);
  });

  it.each([undefined, "", "0", "-2", "1.5", "abc", "2abc", " 2", "99999999999999999999"])(
    "falls back to page 1 for %j",
    (value) => {
      expect(parsePageParam(value)).toBe(1);
    },
  );
});

describe("getPageCount", () => {
  it("rounds partial pages up", () => {
    expect(getPageCount(21, 21)).toBe(1);
    expect(getPageCount(22, 21)).toBe(2);
    expect(getPageCount(63, 21)).toBe(3);
  });

  it("has one page for an empty list", () => {
    expect(getPageCount(0, 21)).toBe(1);
  });
});

describe("pageOffset", () => {
  it("skips the records of earlier pages", () => {
    expect(pageOffset(1, 21)).toBe(0);
    expect(pageOffset(3, 21)).toBe(42);
  });
});

describe("paginationRange", () => {
  it("lists every page when there are few", () => {
    expect(paginationRange(1, 1)).toEqual([1]);
    expect(paginationRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("collapses gaps on both sides of the current page", () => {
    expect(paginationRange(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
  });

  it("collapses only the far side near the ends", () => {
    expect(paginationRange(1, 10)).toEqual([1, 2, "ellipsis", 10]);
    expect(paginationRange(10, 10)).toEqual([1, "ellipsis", 9, 10]);
  });

  it("shows a single skipped page instead of an ellipsis", () => {
    expect(paginationRange(4, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
  });
});

describe("pageHref", () => {
  it("leaves page 1 as the bare path", () => {
    expect(pageHref("/items/snippets", 1)).toBe("/items/snippets");
  });

  it("adds the page param for later pages", () => {
    expect(pageHref("/collections/col_1", 3)).toBe("/collections/col_1?page=3");
  });
});
