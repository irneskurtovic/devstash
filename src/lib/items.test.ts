import { describe, expect, it } from "vitest";

import { formatItemDate, formatItemLongDate } from "@/lib/items";

describe("formatItemDate", () => {
  it("formats as short month and day in UTC", () => {
    expect(formatItemDate(new Date("2026-01-15T23:30:00.000Z"))).toBe("Jan 15");
  });
});

describe("formatItemLongDate", () => {
  it("formats as full month, day and year in UTC", () => {
    expect(formatItemLongDate(new Date("2024-01-15T23:30:00.000Z"))).toBe("January 15, 2024");
  });
});
