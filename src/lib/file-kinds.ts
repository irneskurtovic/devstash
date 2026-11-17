import { fileExtension } from "@/lib/file-uploads";

// Broad file category, used to pick an icon in the file list.
export type FileKind = "pdf" | "text" | "markdown" | "code" | "spreadsheet" | "config" | "image" | "other";

const KIND_BY_EXTENSION: Readonly<Record<string, FileKind>> = {
  ".pdf": "pdf",
  ".txt": "text",
  ".md": "markdown",
  ".json": "code",
  ".xml": "code",
  ".csv": "spreadsheet",
  ".yaml": "config",
  ".yml": "config",
  ".toml": "config",
  ".ini": "config",
  ".png": "image",
  ".jpg": "image",
  ".jpeg": "image",
  ".gif": "image",
  ".webp": "image",
  ".svg": "image",
};

// Category of a file from its extension (case-insensitive); unknown, missing or no extension → "other".
export function fileKind(fileName: string | null | undefined): FileKind {
  if (!fileName) return "other";
  return KIND_BY_EXTENSION[fileExtension(fileName)] ?? "other";
}
