import { describe, expect, it, vi } from "vitest";

import { verifyDemoAdminPassword } from "./demo-admin";

describe("verifyDemoAdminPassword", () => {
  it("accepts the configured password", () => {
    vi.stubEnv("DEMO_ADMIN_PASSWORD", "correct horse");
    expect(verifyDemoAdminPassword("correct horse")).toBe(true);
  });

  it("rejects a wrong password, including prefixes and different lengths", () => {
    vi.stubEnv("DEMO_ADMIN_PASSWORD", "correct horse");
    expect(verifyDemoAdminPassword("correct")).toBe(false);
    expect(verifyDemoAdminPassword("correct horse battery")).toBe(false);
    expect(verifyDemoAdminPassword("")).toBe(false);
  });

  it("rejects everything when the env var is unset or empty", () => {
    vi.stubEnv("DEMO_ADMIN_PASSWORD", undefined);
    expect(verifyDemoAdminPassword("")).toBe(false);
    expect(verifyDemoAdminPassword("anything")).toBe(false);
    vi.stubEnv("DEMO_ADMIN_PASSWORD", "");
    expect(verifyDemoAdminPassword("")).toBe(false);
  });
});
