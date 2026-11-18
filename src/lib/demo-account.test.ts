import { describe, expect, it } from "vitest";

import { DEMO_USER_EMAIL, isDemoEmail, isSignInAllowed } from "./demo-account";

describe("isDemoEmail", () => {
  it("matches the demo email regardless of case and surrounding spaces", () => {
    expect(isDemoEmail(DEMO_USER_EMAIL)).toBe(true);
    expect(isDemoEmail("  Demo@DevStash.IO ")).toBe(true);
  });

  it("does not match other or missing emails", () => {
    expect(isDemoEmail("demo@devstash.io.evil.com")).toBe(false);
    expect(isDemoEmail("user@example.com")).toBe(false);
    expect(isDemoEmail(null)).toBe(false);
    expect(isDemoEmail(undefined)).toBe(false);
  });
});

describe("isSignInAllowed", () => {
  it("refuses GitHub sign-in with the demo email", () => {
    expect(isSignInAllowed("github", "DEMO@devstash.io")).toBe(false);
  });

  it("allows credentials sign-in for the demo email (checked in authorize)", () => {
    expect(isSignInAllowed("credentials", DEMO_USER_EMAIL)).toBe(true);
  });

  it("allows other emails with any provider", () => {
    expect(isSignInAllowed("github", "user@example.com")).toBe(true);
    expect(isSignInAllowed("github", null)).toBe(true);
  });
});
