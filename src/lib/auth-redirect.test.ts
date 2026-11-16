import { describe, expect, it } from "vitest";

import { DEFAULT_SIGN_IN_REDIRECT, safeCallbackUrl } from "./auth-redirect";

describe("safeCallbackUrl", () => {
  it("keeps same-origin relative paths", () => {
    expect(safeCallbackUrl("/profile")).toBe("/profile");
    expect(safeCallbackUrl("/items/snippets?item=1")).toBe("/items/snippets?item=1");
  });

  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "profile", ""])(
    "falls back to the default for %j",
    (value) => {
      expect(safeCallbackUrl(value)).toBe(DEFAULT_SIGN_IN_REDIRECT);
    },
  );

  it("falls back to the default for non-strings", () => {
    expect(safeCallbackUrl(undefined)).toBe(DEFAULT_SIGN_IN_REDIRECT);
    expect(safeCallbackUrl(null)).toBe(DEFAULT_SIGN_IN_REDIRECT);
    expect(safeCallbackUrl(["/profile"])).toBe(DEFAULT_SIGN_IN_REDIRECT);
  });
});
