import "server-only";

import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface RateLimitResult {
  success: boolean;
  // True when the request was refused because the limiter couldn't be checked (fail-closed rules).
  unavailable?: boolean;
  remaining: number;
  // Unix timestamp (ms) when the window resets.
  reset: number;
}

interface RateLimitRule {
  limit: number;
  window: Duration;
}

const RULES = {
  login: { limit: 5, window: "15 m" },
  register: { limit: 3, window: "1 h" },
  forgotPassword: { limit: 3, window: "1 h" },
  resetPassword: { limit: 5, window: "15 m" },
  resendVerification: { limit: 3, window: "15 m" },
  upload: { limit: 20, window: "10 m" },
  aiTags: { limit: 10, window: "1 h" },
  aiSummary: { limit: 30, window: "1 h" },
  aiExplain: { limit: 10, window: "1 h" },
  // Guest "Explain" in the public /demo: per IP, then shared by all guests (keyed globally).
  aiGuestHourly: { limit: 5, window: "1 h" },
  aiGuestDaily: { limit: 15, window: "1 d" },
  // Shared by every AI feature and keyed globally, to stay under the OpenAI account's 50 requests/day.
  aiDaily: { limit: 40, window: "1 d" },
} satisfies Record<string, RateLimitRule>;

export type RateLimitName = keyof typeof RULES;

// Upstash calls taking longer than this are treated as allowed.
const TIMEOUT_MS = 2000;

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN })
    : null;

if (!redis) {
  console.warn("Upstash Redis is not configured; rate limiting is disabled.");
}

const limiters = new Map<RateLimitName, Ratelimit>();

function getLimiter(name: RateLimitName): Ratelimit | null {
  if (!redis) return null;
  let limiter = limiters.get(name);
  if (!limiter) {
    const { limit, window } = RULES[name];
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, window),
      prefix: `ratelimit:${name}`,
      timeout: TIMEOUT_MS,
    });
    limiters.set(name, limiter);
  }
  return limiter;
}

function allowed(): RateLimitResult {
  return { success: true, remaining: -1, reset: 0 };
}

function unavailable(): RateLimitResult {
  return { success: false, unavailable: true, remaining: 0, reset: 0 };
}

interface RateLimitOptions {
  // Refuse the request when Upstash is missing or fails, in production only (each AI call costs money).
  failClosed?: boolean;
}

/** Counts one attempt. Fails open (allows the request) if Upstash is missing or unavailable, unless `failClosed`. */
export async function rateLimit(
  name: RateLimitName,
  key: string,
  { failClosed = false }: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const closed = failClosed && process.env.NODE_ENV === "production";
  const limiter = getLimiter(name);
  if (!limiter) return closed ? unavailable() : allowed();
  try {
    const { success, remaining, reset } = await limiter.limit(key);
    return { success, remaining, reset };
  } catch (error) {
    console.error(`Rate limit check "${name}" failed; ${closed ? "refusing" : "allowing"} request`, error);
    return closed ? unavailable() : allowed();
  }
}

/** Reads the current state without counting an attempt. */
export async function peekRateLimit(name: RateLimitName, key: string): Promise<RateLimitResult> {
  const limiter = getLimiter(name);
  if (!limiter) return allowed();
  try {
    const { remaining, reset } = await limiter.getRemaining(key);
    return { success: remaining > 0, remaining, reset };
  } catch (error) {
    console.error(`Rate limit lookup "${name}" failed`, error);
    return allowed();
  }
}

/** First address in `x-forwarded-for` (set by Vercel and most proxies), else `x-real-ip`. */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

export function rateLimitKey(ip: string, email?: string): string {
  return email ? `${ip}:${email.trim().toLowerCase()}` : ip;
}

export function retryAfterSeconds(reset: number): number {
  return Math.max(1, Math.ceil((reset - Date.now()) / 1000));
}

export function rateLimitMessage(reset: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds(reset) / 60));
  return `Too many attempts. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}
