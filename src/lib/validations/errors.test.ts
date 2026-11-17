import { describe, expect, it } from "vitest";
import { z } from "zod";

import { firstIssueMessage, firstIssuePerField } from "./errors";

const schema = z.object({
  email: z.email("Enter a valid email").min(10, "Too short"),
  password: z.string().min(8, "At least 8 characters"),
  tags: z.array(z.string().min(1, "Tags can't be empty")),
});

function errorFor(input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) throw new Error("expected a validation error");
  return result.error;
}

describe("firstIssueMessage", () => {
  it("returns the first issue's message", () => {
    expect(firstIssueMessage(errorFor({ email: "nope", password: "x", tags: [] }))).toBe("Enter a valid email");
  });

  it("falls back to a generic message", () => {
    expect(firstIssueMessage(new z.ZodError([]))).toBe("Invalid input");
  });
});

describe("firstIssuePerField", () => {
  const invalid = { email: "nope", password: "x", tags: ["ok", ""] };

  it("keeps the first message per top-level field", () => {
    expect(firstIssuePerField(errorFor(invalid))).toEqual({
      email: "Enter a valid email",
      password: "At least 8 characters",
      tags: "Tags can't be empty",
    });
  });

  it("only includes the given fields", () => {
    expect(firstIssuePerField(errorFor(invalid), ["password"] as const)).toEqual({ password: "At least 8 characters" });
  });

  it("ignores issues without a field path", () => {
    const error = new z.ZodError([{ code: "custom", path: [], message: "Form error", input: undefined }]);
    expect(firstIssuePerField(error)).toEqual({});
  });
});
