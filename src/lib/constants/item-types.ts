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
