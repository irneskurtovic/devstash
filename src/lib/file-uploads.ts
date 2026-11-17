// Upload rules for file and image items, shared by the FileUpload component and the upload route.

export const UPLOAD_ITEM_TYPES = ["file", "image"] as const;

export type UploadItemType = (typeof UPLOAD_ITEM_TYPES)[number];

interface UploadConstraint {
  maxBytes: number;
  // Extension (lowercase, with dot) → content type the file is stored and served with.
  contentTypes: Readonly<Record<string, string>>;
  // MIME types a browser may report for these files.
  mimeTypes: ReadonlySet<string>;
}

const MB = 1024 * 1024;

export const UPLOAD_CONSTRAINTS: Readonly<Record<UploadItemType, UploadConstraint>> = {
  image: {
    maxBytes: 5 * MB,
    contentTypes: {
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
    },
    mimeTypes: new Set(["image/png", "image/jpeg", "image/gif", "image/webp", "image/svg+xml"]),
  },
  file: {
    maxBytes: 10 * MB,
    contentTypes: {
      ".pdf": "application/pdf",
      ".txt": "text/plain",
      ".md": "text/markdown",
      ".json": "application/json",
      ".yaml": "application/x-yaml",
      ".yml": "application/x-yaml",
      ".xml": "application/xml",
      ".csv": "text/csv",
      ".toml": "application/toml",
      ".ini": "text/plain",
    },
    mimeTypes: new Set([
      "application/pdf",
      "text/plain",
      "text/markdown",
      "application/json",
      "application/x-yaml",
      "text/yaml",
      "application/xml",
      "text/xml",
      "text/csv",
      "application/toml",
      // Windows browsers report .csv files this way when Excel is installed.
      "application/vnd.ms-excel",
    ]),
  },
};

// Browsers send an empty or generic type for extensions they don't know (.toml, .ini, .md, …).
const UNKNOWN_MIME_TYPES: ReadonlySet<string> = new Set(["", "application/octet-stream"]);

export function isUploadItemType(name: string): name is UploadItemType {
  return (UPLOAD_ITEM_TYPES as readonly string[]).includes(name);
}

// Lowercase extension including the dot, e.g. "Report.PDF" → ".pdf"; "" when there is none.
export function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(dot).toLowerCase() : "";
}

// Content type a file is stored with, decided by its extension (never the browser's MIME type).
export function uploadContentType(typeName: UploadItemType, fileName: string): string | null {
  return UPLOAD_CONSTRAINTS[typeName].contentTypes[fileExtension(fileName)] ?? null;
}

// Value for an <input type="file"> accept attribute.
export function uploadAccept(typeName: UploadItemType): string {
  const { contentTypes, mimeTypes } = UPLOAD_CONSTRAINTS[typeName];
  return [...Object.keys(contentTypes), ...mimeTypes].join(",");
}

// e.g. "PNG, JPG, JPEG, GIF, WEBP, SVG up to 5 MB".
export function uploadHint(typeName: UploadItemType): string {
  const { contentTypes, maxBytes } = UPLOAD_CONSTRAINTS[typeName];
  const extensions = Object.keys(contentTypes).map((ext) => ext.slice(1).toUpperCase());
  return `${extensions.join(", ")} up to ${formatFileSize(maxBytes)}`;
}

// Same limit as most file systems. The name is stored URI-encoded in R2 object metadata, which is
// capped at about 2 KB, so this keeps even fully non-ASCII names well within it.
export const MAX_FILE_NAME_BYTES = 255;

const utf8 = new TextEncoder();

interface UploadCandidate {
  name: string;
  size: number;
  type: string;
}

// Error message for a file that can't be uploaded as this type, or null when it's allowed.
export function validateUpload(typeName: UploadItemType, file: UploadCandidate): string | null {
  const { maxBytes, mimeTypes } = UPLOAD_CONSTRAINTS[typeName];
  const label = typeName === "image" ? "Image" : "File";

  if (utf8.encode(file.name).length > MAX_FILE_NAME_BYTES) {
    return `${label} name is too long. Rename it to ${MAX_FILE_NAME_BYTES} characters or fewer and try again.`;
  }
  if (!uploadContentType(typeName, file.name)) {
    return `${label} type not supported. Allowed: ${uploadHint(typeName)}.`;
  }
  const mimeType = file.type.toLowerCase();
  if (!UNKNOWN_MIME_TYPES.has(mimeType) && !mimeTypes.has(mimeType)) {
    return `${label} type not supported. Allowed: ${uploadHint(typeName)}.`;
  }
  if (file.size === 0) return `${label} is empty.`;
  if (file.size > maxBytes) return `${label} is too large. Maximum size is ${formatFileSize(maxBytes)}.`;
  return null;
}

// Human-readable size, e.g. 1536 → "1.5 KB".
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${Number(value.toFixed(1))} ${units[unit]}`;
}

// Content-Disposition header value with an ASCII fallback name and the full UTF-8 name (RFC 6266).
export function contentDisposition(type: "inline" | "attachment", fileName: string): string {
  const fallback = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_") || "download";
  const encoded = encodeURIComponent(fileName).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return `${type}; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
