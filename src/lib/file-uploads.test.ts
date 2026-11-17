import { describe, expect, it } from "vitest";

import {
  MAX_FILE_NAME_BYTES,
  contentDisposition,
  fileExtension,
  formatFileSize,
  isUploadItemType,
  uploadAccept,
  uploadContentType,
  uploadHint,
  validateUpload,
} from "@/lib/file-uploads";

const MB = 1024 * 1024;

describe("fileExtension", () => {
  it("returns the lowercase extension with its dot", () => {
    expect(fileExtension("Report.PDF")).toBe(".pdf");
    expect(fileExtension("archive.tar.gz")).toBe(".gz");
  });

  it("returns an empty string without an extension or for dotfiles", () => {
    expect(fileExtension("README")).toBe("");
    expect(fileExtension(".env")).toBe("");
  });
});

describe("isUploadItemType", () => {
  it("is true only for file and image", () => {
    expect(isUploadItemType("file")).toBe(true);
    expect(isUploadItemType("image")).toBe(true);
    expect(isUploadItemType("snippet")).toBe(false);
  });
});

describe("uploadContentType", () => {
  it("maps extensions to stored content types", () => {
    expect(uploadContentType("image", "a.JPG")).toBe("image/jpeg");
    expect(uploadContentType("image", "a.svg")).toBe("image/svg+xml");
    expect(uploadContentType("file", "config.yml")).toBe("application/x-yaml");
    expect(uploadContentType("file", "settings.ini")).toBe("text/plain");
  });

  it("returns null for extensions the type doesn't allow", () => {
    expect(uploadContentType("image", "doc.pdf")).toBeNull();
    expect(uploadContentType("file", "photo.png")).toBeNull();
    expect(uploadContentType("file", "script.exe")).toBeNull();
  });
});

describe("validateUpload", () => {
  const pdf = { name: "spec.pdf", size: 1000, type: "application/pdf" };

  it("accepts allowed files", () => {
    expect(validateUpload("file", pdf)).toBeNull();
    expect(validateUpload("image", { name: "logo.png", size: 5 * MB, type: "image/png" })).toBeNull();
  });

  it("accepts an empty or generic browser MIME type when the extension is allowed", () => {
    expect(validateUpload("file", { name: "Cargo.toml", size: 10, type: "" })).toBeNull();
    expect(validateUpload("file", { name: "notes.md", size: 10, type: "application/octet-stream" })).toBeNull();
  });

  it("rejects disallowed extensions", () => {
    expect(validateUpload("file", { ...pdf, name: "virus.exe" })).toMatch(/^File type not supported/);
    expect(validateUpload("image", { ...pdf, name: "a.bmp", type: "image/bmp" })).toMatch(/^Image type not supported/);
  });

  it("rejects a MIME type that doesn't belong to the type", () => {
    expect(validateUpload("image", { name: "fake.png", size: 10, type: "text/html" })).toMatch(/not supported/);
  });

  it("enforces the size limits", () => {
    expect(validateUpload("image", { name: "big.png", size: 5 * MB + 1, type: "image/png" })).toBe(
      "Image is too large. Maximum size is 5 MB.",
    );
    expect(validateUpload("file", { ...pdf, size: 10 * MB })).toBeNull();
    expect(validateUpload("file", { ...pdf, size: 10 * MB + 1 })).toBe("File is too large. Maximum size is 10 MB.");
  });

  it("rejects empty files", () => {
    expect(validateUpload("file", { ...pdf, size: 0 })).toBe("File is empty.");
  });

  it("limits the file name to 255 UTF-8 bytes", () => {
    const longName = (length: number, char = "a") => `${char.repeat(length)}.pdf`;
    expect(validateUpload("file", { ...pdf, name: longName(MAX_FILE_NAME_BYTES - 4) })).toBeNull();
    expect(validateUpload("file", { ...pdf, name: longName(MAX_FILE_NAME_BYTES - 3) })).toMatch(
      /^File name is too long/,
    );
    // 100 three-byte characters are only 104 UTF-16 units but 304 bytes.
    expect(validateUpload("image", { name: longName(100, "画").replace(".pdf", ".png"), size: 10, type: "image/png" })).toMatch(
      /^Image name is too long/,
    );
  });
});

describe("uploadAccept and uploadHint", () => {
  it("lists extensions and MIME types for the file picker", () => {
    const accept = uploadAccept("image").split(",");
    expect(accept).toContain(".webp");
    expect(accept).toContain("image/svg+xml");
  });

  it("describes the allowed files", () => {
    expect(uploadHint("image")).toBe("PNG, JPG, JPEG, GIF, WEBP, SVG up to 5 MB");
  });
});

describe("formatFileSize", () => {
  it("formats bytes, kilobytes and megabytes", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(10 * MB)).toBe("10 MB");
  });
});

describe("contentDisposition", () => {
  it("includes a plain and a UTF-8 file name", () => {
    expect(contentDisposition("attachment", "report.pdf")).toBe(
      `attachment; filename="report.pdf"; filename*=UTF-8''report.pdf`,
    );
  });

  it("replaces quotes and non-ASCII characters in the fallback name", () => {
    const header = contentDisposition("inline", 'Bericht "ä".png');
    expect(header).toContain('filename="Bericht ___.png"');
    expect(header).toContain("filename*=UTF-8''Bericht%20%22%C3%A4%22.png");
  });
});
