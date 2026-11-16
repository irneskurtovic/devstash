import { describe, expect, it } from "vitest";

import { formatJoinedDate, getInitials } from "./user";

describe("getInitials", () => {
  it("uses the first and last words of the name", () => {
    expect(getInitials("Brad Traversy")).toBe("BT");
    expect(getInitials("  ada  byron  lovelace ")).toBe("AL");
  });

  it("uses one letter for a single-word name", () => {
    expect(getInitials("demo")).toBe("D");
  });

  it("falls back to the email's first letter", () => {
    expect(getInitials(null, "demo@devstash.io")).toBe("D");
    expect(getInitials("   ", "x@y.z")).toBe("X");
  });

  it("returns ? when there is nothing to use", () => {
    expect(getInitials()).toBe("?");
    expect(getInitials("", "")).toBe("?");
  });
});

describe("formatJoinedDate", () => {
  it("formats in UTC", () => {
    expect(formatJoinedDate(new Date("2026-11-16T23:30:00Z"))).toBe("November 16, 2026");
  });
});
