import type { z } from "zod";

// Message for the first issue, e.g. to show above a form or return from an action.
export function firstIssueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input";
}

// First message per top-level field, e.g. { email: "Enter a valid email" }. Issues inside a field
// (like one tag in a list) count for that field. With `fields`, issues on other paths are ignored.
export function firstIssuePerField<K extends string>(
  error: z.ZodError,
  fields?: readonly K[],
): Partial<Record<K, string>> {
  const errors: Partial<Record<K, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") continue;
    if (fields && !(fields as readonly string[]).includes(field)) continue;
    errors[field as K] ??= issue.message;
  }
  return errors;
}
