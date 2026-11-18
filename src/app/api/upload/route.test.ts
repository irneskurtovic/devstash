import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { isProUser } from "@/lib/db/plan";
import { putFile } from "@/lib/r2";
import { rateLimit, type RateLimitResult } from "@/lib/rate-limit";

import { POST } from "./route";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/plan", () => ({ isProUser: vi.fn() }));
vi.mock("@/lib/r2", () => ({
  buildFileKey: vi.fn((userId: string) => `users/${userId}/key.txt`),
  putFile: vi.fn(),
}));
vi.mock("@/lib/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/rate-limit")>()),
  rateLimit: vi.fn(),
}));

const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockIsPro = vi.mocked(isProUser);
const mockRateLimit = vi.mocked(rateLimit);
const mockPutFile = vi.mocked(putFile);
const ok: RateLimitResult = { success: true, remaining: 19, reset: 0 };

function uploadRequest(): Request {
  const form = new FormData();
  form.set("type", "file");
  form.set("file", new File(["hello"], "notes.txt", { type: "text/plain" }));
  const request = new Request("http://localhost/api/upload", { method: "POST", body: form });
  // Node's Request doesn't set Content-Length for FormData bodies; browsers do.
  const headers = new Headers(request.headers);
  headers.set("content-length", "1000");
  return new Request(request, { headers });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });
  mockIsPro.mockResolvedValue(true);
  mockRateLimit.mockResolvedValue(ok);
});

describe("POST /api/upload", () => {
  it("rejects signed-out requests", async () => {
    mockAuth.mockResolvedValueOnce(null);
    expect((await POST(uploadRequest())).status).toBe(401);
    expect(mockPutFile).not.toHaveBeenCalled();
  });

  it("rejects Free users with 403 before the rate limit", async () => {
    mockIsPro.mockResolvedValueOnce(false);
    const response = await POST(uploadRequest());
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ success: false, error: "File and image uploads require Pro." });
    expect(mockIsPro).toHaveBeenCalledWith("user_1");
    expect(mockRateLimit).not.toHaveBeenCalled();
    expect(mockPutFile).not.toHaveBeenCalled();
  });

  it("rate limits Pro users per user with 429 and Retry-After", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, remaining: 0, reset: Date.now() + 120_000 });
    const response = await POST(uploadRequest());
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBeTruthy();
    expect(mockRateLimit).toHaveBeenCalledWith("upload", "user_1");
    expect(mockPutFile).not.toHaveBeenCalled();
  });

  it("refuses requests without a Content-Length", async () => {
    const form = new FormData();
    form.set("type", "file");
    const response = await POST(new Request("http://localhost/api/upload", { method: "POST", body: form }));
    expect(response.status).toBe(411);
  });

  it("stores a Pro user's file under their own prefix", async () => {
    const response = await POST(uploadRequest());
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      success: true,
      data: { key: "users/user_1/key.txt", fileName: "notes.txt", fileSize: 5 },
      error: null,
    });
    expect(mockPutFile).toHaveBeenCalledWith(expect.objectContaining({ key: "users/user_1/key.txt", itemType: "file" }));
  });
});
