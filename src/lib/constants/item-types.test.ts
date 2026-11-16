import { describe, expect, it } from "vitest";

import { itemTypeLabel, itemTypeSlug, SYSTEM_ITEM_TYPES, systemItemTypeBySlug } from "./item-types";

describe("item type helpers", () => {
  it("builds plural slugs and labels", () => {
    expect(itemTypeSlug("snippet")).toBe("snippets");
    expect(itemTypeLabel("snippet")).toBe("Snippets");
  });

  it("finds every system type by its slug", () => {
    for (const type of SYSTEM_ITEM_TYPES) {
      expect(systemItemTypeBySlug(itemTypeSlug(type.name))).toBe(type);
    }
  });

  it("returns undefined for unknown or singular slugs", () => {
    expect(systemItemTypeBySlug("snippet")).toBeUndefined();
    expect(systemItemTypeBySlug("videos")).toBeUndefined();
  });
});
