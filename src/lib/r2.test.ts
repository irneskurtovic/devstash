import { beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
vi.mock("@aws-sdk/client-s3", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@aws-sdk/client-s3")>();
  return { ...actual, S3Client: vi.fn(function S3Client() { return { send }; }) };
});

const { NotFound } = await import("@aws-sdk/client-s3");
const { buildFileKey, deleteFile, getFileInfo, isOwnedFileKey, putFile } = await import("@/lib/r2");

beforeEach(() => {
  send.mockReset();
  vi.stubEnv("R2_ACCOUNT_ID", "account");
  vi.stubEnv("R2_ACCESS_KEY_ID", "key");
  vi.stubEnv("R2_SECRET_ACCESS_KEY", "secret");
  vi.stubEnv("R2_BUCKET_NAME", "bucket");
});

describe("file keys", () => {
  it("builds a random key under the user's prefix, keeping the extension", () => {
    const key = buildFileKey("user_1", "Photo.PNG");
    expect(key).toMatch(/^users\/user_1\/[0-9a-f-]{36}\.png$/);
    expect(buildFileKey("user_1", "Photo.PNG")).not.toBe(key);
  });

  it("accepts only keys generated for that user", () => {
    const key = buildFileKey("user_1", "a.pdf");
    expect(isOwnedFileKey("user_1", key)).toBe(true);
    expect(isOwnedFileKey("user_2", key)).toBe(false);
    expect(isOwnedFileKey("user_1", "users/user_1/../user_2/x.pdf")).toBe(false);
    expect(isOwnedFileKey("user_1", "users/user_1/anything.pdf")).toBe(false);
    expect(isOwnedFileKey("user_1", "")).toBe(false);
  });
});

describe("R2 calls", () => {
  it("stores the original name and item type as metadata", async () => {
    send.mockResolvedValue({});
    await putFile({ key: "k", body: new Uint8Array([1, 2]), contentType: "image/png", fileName: "my logo.png", itemType: "image" });
    const input = send.mock.calls[0][0].input;
    expect(input).toMatchObject({
      Bucket: "bucket",
      Key: "k",
      ContentType: "image/png",
      ContentLength: 2,
      Metadata: { "file-name": "my%20logo.png", "item-type": "image" },
    });
  });

  it("reads file info back from metadata", async () => {
    send.mockResolvedValue({
      ContentLength: 2048,
      ContentType: "application/pdf",
      Metadata: { "file-name": "spec%20v2.pdf", "item-type": "file" },
    });
    await expect(getFileInfo("k")).resolves.toEqual({
      fileName: "spec v2.pdf",
      fileSize: 2048,
      contentType: "application/pdf",
      itemType: "file",
    });
  });

  it("returns null for missing objects or objects without our metadata", async () => {
    send.mockRejectedValue(new NotFound({ message: "not found", $metadata: {} }));
    await expect(getFileInfo("k")).resolves.toBeNull();

    send.mockResolvedValue({ ContentLength: 1, Metadata: {} });
    await expect(getFileInfo("k")).resolves.toBeNull();
  });

  it("rethrows other errors", async () => {
    send.mockRejectedValue(new Error("network"));
    await expect(getFileInfo("k")).rejects.toThrow("network");
  });

  it("deletes by key", async () => {
    send.mockResolvedValue({});
    await deleteFile("users/user_1/k.pdf");
    expect(send.mock.calls[0][0].input).toEqual({ Bucket: "bucket", Key: "users/user_1/k.pdf" });
  });

  it("throws a clear error when R2 is not configured", async () => {
    vi.stubEnv("R2_BUCKET_NAME", "");
    await expect(deleteFile("k")).rejects.toThrow("Cloudflare R2 is not configured");
  });
});
