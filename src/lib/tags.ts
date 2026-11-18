// Comma-separated tag input → trimmed, non-empty, unique tag names in input order.
export function parseTags(input: string): string[] {
  const tags = input
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
  return [...new Set(tags)];
}

// Appends a tag to comma-separated tag text, unless it's already there (case-insensitive).
export function appendTag(input: string, tag: string): string {
  const tags = parseTags(input);
  if (tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) return input;
  return [...tags, tag].join(", ");
}
