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

export type ItemListLayout = "files" | "gallery" | "cards";

// How /items/[type] lists a type: files as rows, images as a thumbnail gallery, the rest as cards.
export function itemListLayout(typeName: string): ItemListLayout {
  if (typeName === "file") return "files";
  if (typeName === "image") return "gallery";
  return "cards";
}

const SYSTEM_TYPE_ORDER: readonly string[] = SYSTEM_ITEM_TYPES.map((type) => type.name);

// A sorted copy of item types in the canonical SYSTEM_ITEM_TYPES order (snippet, prompt, …).
export function sortBySystemTypeOrder<T extends { name: string }>(types: readonly T[]): T[] {
  return [...types].sort((a, b) => SYSTEM_TYPE_ORDER.indexOf(a.name) - SYSTEM_TYPE_ORDER.indexOf(b.name));
}

// System item type for a /items route segment, e.g. "snippets" → snippet; undefined if unknown.
export function systemItemTypeBySlug(slug: string): SystemItemType | undefined {
  return SYSTEM_ITEM_TYPES.find((type) => itemTypeSlug(type.name) === slug);
}

export interface EditableItemFields {
  content: boolean;
  language: boolean;
  url: boolean;
}

const CONTENT_TYPES: ReadonlySet<string> = new Set(["snippet", "prompt", "command", "note"]);
const LANGUAGE_TYPES: ReadonlySet<string> = new Set(["snippet", "command"]);
const URL_TYPES: ReadonlySet<string> = new Set(["link"]);

// Type-specific fields the item editor shows (and the update query writes) for a type.
export function editableItemFields(typeName: string): EditableItemFields {
  return {
    content: CONTENT_TYPES.has(typeName),
    language: LANGUAGE_TYPES.has(typeName),
    url: URL_TYPES.has(typeName),
  };
}

// Types users can create from the New Item dialog (file and image via an upload).
export const CREATABLE_ITEM_TYPES = ["snippet", "prompt", "command", "note", "link", "file", "image"] as const;

export type CreatableItemType = (typeof CREATABLE_ITEM_TYPES)[number];

export const CODE_EDITOR_ITEM_TYPES = ["snippet", "command"] as const;

const CODE_EDITOR_TYPES: ReadonlySet<string> = new Set(CODE_EDITOR_ITEM_TYPES);

// Types whose content is code, shown in the Monaco CodeEditor instead of plain text.
export function usesCodeEditor(typeName: string): boolean {
  return CODE_EDITOR_TYPES.has(typeName);
}

const MARKDOWN_EDITOR_TYPES: ReadonlySet<string> = new Set(["prompt", "note"]);

// Types whose content is Markdown, shown in the MarkdownEditor (Write/Preview).
export function usesMarkdownEditor(typeName: string): boolean {
  return MARKDOWN_EDITOR_TYPES.has(typeName);
}

// True for types the New Item dialog can create.
export function isCreatableItemType(name: string): name is CreatableItemType {
  return (CREATABLE_ITEM_TYPES as readonly string[]).includes(name);
}

// Singular display label, e.g. "snippet" → "Snippet".
export function itemTypeSingularLabel(name: string): string {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}
