import { describe, expect, it } from "vitest";

import { parseUploadResponse } from "@/lib/upload-client";

describe("parseUploadResponse", () => {
  const data = { key: "users/u/k.pdf", fileName: "a.pdf", fileSize: 10 };

  it("returns the uploaded file on success", () => {
    expect(parseUploadResponse(201, JSON.stringify({ success: true, data, error: null }))).toEqual(data);
  });

  it("throws the API error message", () => {
    const body = JSON.stringify({ success: false, data: null, error: "File is too large. Maximum size is 10 MB." });
    expect(() => parseUploadResponse(400, body)).toThrow("File is too large. Maximum size is 10 MB.");
  });

  it("falls back for non-JSON responses", () => {
    expect(() => parseUploadResponse(413, "Payload Too Large")).toThrow("File is too large.");
    expect(() => parseUploadResponse(502, "<html>")).toThrow("Upload failed. Please try again.");
  });
});
