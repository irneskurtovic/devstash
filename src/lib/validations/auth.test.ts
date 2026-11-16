import { describe, expect, it } from "vitest";

import { changePasswordSchema, registerSchema, signInSchema } from "./auth";

const firstError = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe("signInSchema", () => {
  it("trims and lowercases the email", () => {
    const result = signInSchema.parse({ email: "  Demo@DevStash.io ", password: "x" });
    expect(result.email).toBe("demo@devstash.io");
  });

  it("rejects an invalid email", () => {
    expect(firstError(signInSchema.safeParse({ email: "nope", password: "x" }))).toBe(
      "Enter a valid email address",
    );
  });
});

describe("registerSchema", () => {
  const valid = { name: "Demo", email: "demo@devstash.io", password: "password1", confirmPassword: "password1" };

  it("accepts valid input", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("enforces password length", () => {
    expect(firstError(registerSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" }))).toBe(
      "Password must be at least 8 characters",
    );
    const long = "a".repeat(73);
    expect(registerSchema.safeParse({ ...valid, password: long, confirmPassword: long }).success).toBe(false);
  });

  it("requires matching passwords", () => {
    expect(firstError(registerSchema.safeParse({ ...valid, confirmPassword: "different1" }))).toBe(
      "Passwords do not match",
    );
  });
});

describe("changePasswordSchema", () => {
  it("rejects reusing the current password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "password1",
      password: "password1",
      confirmPassword: "password1",
    });
    expect(firstError(result)).toBe("New password must be different from the current one");
  });
});
