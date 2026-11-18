import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique, verifyPassword } = vi.hoisted(() => ({ findUnique: vi.fn(), verifyPassword: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { user: { findUnique } } }));
vi.mock("@/lib/password", () => ({ verifyPassword }));
vi.mock("@/lib/verification", () => ({ EMAIL_VERIFICATION_ENABLED: true }));
// The real module extends next-auth's CredentialsSignin, which doesn't load outside Next.
vi.mock("@/lib/auth-errors", () => ({ EmailNotVerifiedError: class EmailNotVerifiedError extends Error {} }));

import { EmailNotVerifiedError } from "@/lib/auth-errors";

import { authorizeCredentials } from "./credentials";

const DEMO = "demo@devstash.io";
const verified = new Date("2026-01-01");
const dbUser = (overrides: Record<string, unknown> = {}) => ({
  id: "user_1",
  name: "User",
  email: "user@example.com",
  image: null,
  password: "hash",
  emailVerified: verified,
  ...overrides,
});
const demoUser = (overrides: Record<string, unknown> = {}) =>
  dbUser({ id: "demo_1", name: "Demo User", email: DEMO, ...overrides });

beforeEach(() => {
  vi.stubEnv("DEMO_ADMIN_PASSWORD", "admin-secret");
});

describe("authorizeCredentials — demo account", () => {
  it("signs in with DEMO_ADMIN_PASSWORD and ignores the stored hash", async () => {
    findUnique.mockResolvedValue(demoUser({ password: "old-hash" }));
    const user = await authorizeCredentials(DEMO, "admin-secret");
    expect(user).toEqual({ id: "demo_1", name: "Demo User", email: DEMO, image: null });
    expect(verifyPassword).not.toHaveBeenCalled();
  });

  it("works when the demo user has no stored password", async () => {
    findUnique.mockResolvedValue(demoUser({ password: null }));
    expect(await authorizeCredentials(DEMO, "admin-secret")).not.toBeNull();
  });

  it("rejects a wrong password without querying the database", async () => {
    expect(await authorizeCredentials(DEMO, "wrong")).toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("rejects the old stored password", async () => {
    findUnique.mockResolvedValue(demoUser());
    verifyPassword.mockResolvedValue(true);
    expect(await authorizeCredentials(DEMO, "12345678")).toBeNull();
  });

  it("is impossible when DEMO_ADMIN_PASSWORD is unset", async () => {
    vi.stubEnv("DEMO_ADMIN_PASSWORD", undefined);
    findUnique.mockResolvedValue(demoUser());
    expect(await authorizeCredentials(DEMO, "")).toBeNull();
    expect(await authorizeCredentials(DEMO, "admin-secret")).toBeNull();
  });

  it("returns null when the demo user doesn't exist", async () => {
    findUnique.mockResolvedValue(null);
    expect(await authorizeCredentials(DEMO, "admin-secret")).toBeNull();
  });
});

describe("authorizeCredentials — regular users", () => {
  it("signs in with the stored password", async () => {
    findUnique.mockResolvedValue(dbUser());
    verifyPassword.mockResolvedValue(true);
    const user = await authorizeCredentials("user@example.com", "password1");
    expect(verifyPassword).toHaveBeenCalledWith("password1", "hash");
    expect(user?.id).toBe("user_1");
  });

  it("does not accept DEMO_ADMIN_PASSWORD for other accounts", async () => {
    findUnique.mockResolvedValue(dbUser());
    verifyPassword.mockResolvedValue(false);
    expect(await authorizeCredentials("user@example.com", "admin-secret")).toBeNull();
  });

  it("rejects OAuth-only users and unknown emails", async () => {
    findUnique.mockResolvedValue(dbUser({ password: null }));
    expect(await authorizeCredentials("user@example.com", "password1")).toBeNull();
    findUnique.mockResolvedValue(null);
    expect(await authorizeCredentials("nobody@example.com", "password1")).toBeNull();
  });

  it("throws for unverified emails only after a correct password", async () => {
    findUnique.mockResolvedValue(dbUser({ emailVerified: null }));
    verifyPassword.mockResolvedValue(false);
    expect(await authorizeCredentials("user@example.com", "wrong")).toBeNull();
    verifyPassword.mockResolvedValue(true);
    await expect(authorizeCredentials("user@example.com", "password1")).rejects.toBeInstanceOf(
      EmailNotVerifiedError,
    );
  });
});
