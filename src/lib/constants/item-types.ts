// Built-in item types. Seeded into the database by prisma/seed.mts; never edited by users.
export const SYSTEM_ITEM_TYPES = [
  { name: "snippet", icon: "Code", color: "#3b82f6", contentType: "TEXT", proOnly: false },
  { name: "prompt", icon: "Sparkles", color: "#8b5cf6", contentType: "TEXT", proOnly: false },
  { name: "command", icon: "Terminal", color: "#f97316", contentType: "TEXT", proOnly: false },
  { name: "note", icon: "StickyNote", color: "#fde047", contentType: "TEXT", proOnly: false },
  { name: "link", icon: "Link", color: "#10b981", contentType: "URL", proOnly: false },
  { name: "file", icon: "File", color: "#6b7280", contentType: "FILE", proOnly: true },
  { name: "image", icon: "Image", color: "#ec4899", contentType: "FILE", proOnly: true },
] as const;

// Plural route segment under /items, e.g. "snippet" → "snippets".
export function itemTypeSlug(name: string): string {
  return `${name}s`;
}

// Plural display label, e.g. "snippet" → "Snippets".
export function itemTypeLabel(name: string): string {
  const slug = itemTypeSlug(name);
  return `${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
}

export type SystemItemType = (typeof SYSTEM_ITEM_TYPES)[number];

// System item type for a /items route segment, e.g. "snippets" → snippet; undefined if unknown.
export function systemItemTypeBySlug(slug: string): SystemItemType | undefined {
  return SYSTEM_ITEM_TYPES.find((type) => itemTypeSlug(type.name) === slug);
}
