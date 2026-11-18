import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getClientIp, rateLimit, rateLimitKey, rateLimitMessage, retryAfterSeconds } from "./rate-limit";

describe("getClientIp", () => {
  it("uses the first x-forwarded-for address", () => {
    const headers = new Headers({ "x-forwarded-for": " 1.1.1.1 , 2.2.2.2", "x-real-ip": "3.3.3.3" });
    expect(getClientIp(headers)).toBe("1.1.1.1");
  });

  it("falls back to x-real-ip, then unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": " 3.3.3.3 " }))).toBe("3.3.3.3");
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});

describe("rateLimitKey", () => {
  it("combines the IP with a normalized email", () => {
    expect(rateLimitKey("1.1.1.1", "  Demo@DevStash.io ")).toBe("1.1.1.1:demo@devstash.io");
    expect(rateLimitKey("1.1.1.1")).toBe("1.1.1.1");
  });
});

describe("retry timing", () => {
  const now = new Date("2026-11-16T12:00:00Z").getTime();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("rounds seconds up with a minimum of 1", () => {
    expect(retryAfterSeconds(now + 1500)).toBe(2);
    expect(retryAfterSeconds(now - 5000)).toBe(1);
  });

  it("formats the wait in minutes", () => {
    expect(rateLimitMessage(now + 30_000)).toBe("Too many attempts. Please try again in 1 minute.");
    expect(rateLimitMessage(now + 14 * 60_000 + 1)).toBe("Too many attempts. Please try again in 15 minutes.");
  });
});

// Upstash isn't configured in tests, so these exercise the "limiter unavailable" path.
describe("rateLimit without Upstash", () => {
  it("fails open by default", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await rateLimit("login", "key")).toMatchObject({ success: true });
  });

  it("fails closed in production when asked to", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await rateLimit("aiTags", "user_1", { failClosed: true })).toMatchObject({
      success: false,
      unavailable: true,
    });
  });

  it("still fails open outside production for fail-closed rules", async () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(await rateLimit("aiTags", "user_1", { failClosed: true })).toMatchObject({ success: true });
  });
});
