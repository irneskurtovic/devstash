import OpenAI from "openai";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { getOpenAI } from "@/lib/ai/openai";
import { getItemDetail } from "@/lib/db/items";
import { isProUser } from "@/lib/db/plan";
import { rateLimit, type RateLimitResult } from "@/lib/rate-limit";
import { getDemoUserId } from "@/lib/workspace-user";
import type { ItemDetail } from "@/types/item";

import { explainCode, explainDemoItem, generateAutoTags, generateDescription } from "./ai";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/plan", () => ({ isProUser: vi.fn() }));
vi.mock("@/lib/db/items", () => ({ getItemDetail: vi.fn() }));
vi.mock("@/lib/workspace-user", () => ({ getDemoUserId: vi.fn() }));
vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })) }));
vi.mock("@/lib/ai/openai", () => ({ AI_MODEL: "test-model", getOpenAI: vi.fn() }));
vi.mock("@/lib/rate-limit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/rate-limit")>()),
  rateLimit: vi.fn(),
}));

const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockIsPro = vi.mocked(isProUser);
const mockRateLimit = vi.mocked(rateLimit);
const mockCreate = vi.fn();
const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });

const ok: RateLimitResult = { success: true, remaining: 5, reset: 0 };
const input = { typeName: "snippet", title: "useDebounce hook", content: "const x = 1;", tags: ["react"] };
const reply = (output_text: string, status = "completed") => ({ status, output_text, incomplete_details: null });

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  signedIn();
  mockIsPro.mockResolvedValue(true);
  mockRateLimit.mockResolvedValue(ok);
  mockCreate.mockResolvedValue(reply('{"tags": ["React", "hooks", "debounce"]}'));
  vi.mocked(getOpenAI).mockReturnValue({ responses: { create: mockCreate } } as unknown as OpenAI);
});

describe("generateAutoTags", () => {
  it("returns cleaned suggestions without the item's existing tags", async () => {
    const result = await generateAutoTags(input);

    expect(result).toEqual({ success: true, data: ["hooks", "debounce"], error: null });
    expect(mockRateLimit).toHaveBeenNthCalledWith(1, "aiTags", "user_1", { failClosed: true });
    expect(mockRateLimit).toHaveBeenNthCalledWith(2, "aiDaily", "global", { failClosed: true });
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "test-model",
        reasoning: { effort: "none" },
        store: false,
        max_output_tokens: 200,
        text: { format: { type: "json_object" } },
      }),
    );
  });

  it("sends at most 2,000 characters of content", async () => {
    await generateAutoTags({ ...input, content: "y".repeat(5_000) });
    const prompt = mockCreate.mock.calls[0][0].input as string;
    expect(prompt).toContain("y".repeat(2_000));
    expect(prompt).not.toContain("y".repeat(2_001));
  });

  it("rejects signed-out users", async () => {
    mockAuth.mockResolvedValue(null);
    expect(await generateAutoTags(input)).toMatchObject({ success: false, error: "You're not signed in." });
    expect(mockIsPro).not.toHaveBeenCalled();
  });

  it("rejects Free users before rate limiting or calling OpenAI", async () => {
    mockIsPro.mockResolvedValue(false);
    const result = await generateAutoTags(input);
    expect(result).toMatchObject({ success: false, code: "pro_required", error: "AI features require Pro." });
    expect(mockRateLimit).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("validates input before rate limiting", async () => {
    const result = await generateAutoTags({ ...input, title: "  " });
    expect(result).toMatchObject({ success: false, error: "Add a title first" });
    expect(mockRateLimit).not.toHaveBeenCalled();
  });

  it("returns the per-user limit message without using the daily cap", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, remaining: 0, reset: Date.now() + 60_000 });
    const result = await generateAutoTags(input);
    expect(result).toMatchObject({ success: false, code: "rate_limited" });
    expect(result.error).toMatch(/^Too many attempts/);
    expect(mockRateLimit).toHaveBeenCalledTimes(1);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns the daily cap message", async () => {
    mockRateLimit.mockResolvedValueOnce(ok).mockResolvedValueOnce({ success: false, remaining: 0, reset: 0 });
    expect(await generateAutoTags(input)).toMatchObject({
      success: false,
      code: "daily_limit",
      error: "Today's AI limit is used up. Try again tomorrow.",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("refuses when the rate limiter is unavailable", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, unavailable: true, remaining: 0, reset: 0 });
    expect(await generateAutoTags(input)).toMatchObject({ success: false, code: "unavailable" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("fails when the model reply can't be parsed or is incomplete", async () => {
    const noTags = { success: false, error: "Couldn't generate tag suggestions for this item." };
    mockCreate.mockResolvedValueOnce(reply("not json"));
    expect(await generateAutoTags(input)).toMatchObject(noTags);
    mockCreate.mockResolvedValueOnce(reply('{"tags": ["a"', "incomplete"));
    expect(await generateAutoTags(input)).toMatchObject(noTags);
  });

  it("maps OpenAI errors to friendly messages", async () => {
    mockCreate.mockRejectedValueOnce(new OpenAI.RateLimitError(429, undefined, "quota exceeded sk-secret", new Headers()));
    const busy = await generateAutoTags(input);
    expect(busy.error).toBe("AI is busy right now. Please try again in a minute.");

    mockCreate.mockRejectedValueOnce(new OpenAI.APIError(500, undefined, "internal details", new Headers()));
    const failed = await generateAutoTags(input);
    expect(failed.error).toBe("The AI service had a problem. Please try again.");
    expect(failed.error).not.toContain("internal");
  });

  it("reports AI as unavailable when the client can't be created", async () => {
    vi.mocked(getOpenAI).mockImplementation(() => {
      throw new Error("OPENAI_API_KEY is not set.");
    });
    expect(await generateAutoTags(input)).toMatchObject({
      success: false,
      error: "AI features are temporarily unavailable. Please try again later.",
    });
  });
});

describe("generateDescription", () => {
  const draft = { typeName: "snippet", title: "useDebounce hook", content: "const x = 1;", tags: ["react"] };

  beforeEach(() => {
    mockCreate.mockResolvedValue(reply('  "Debounces a value.\nUseful for search inputs."  '));
  });

  it("returns a cleaned description using the summary rate limit", async () => {
    const result = await generateDescription(draft);

    expect(result).toEqual({ success: true, data: "Debounces a value. Useful for search inputs.", error: null });
    expect(mockRateLimit).toHaveBeenNthCalledWith(1, "aiSummary", "user_1", { failClosed: true });
    expect(mockRateLimit).toHaveBeenNthCalledWith(2, "aiDaily", "global", { failClosed: true });
    const request = mockCreate.mock.calls[0][0];
    expect(request).toMatchObject({ model: "test-model", reasoning: { effort: "none" }, store: false, max_output_tokens: 300 });
    expect(request.text).toBeUndefined();
    expect(request.input).toContain("<item_title>\nuseDebounce hook\n</item_title>");
  });

  it("works for a file with only a file name", async () => {
    const result = await generateDescription({ typeName: "file", title: "", fileName: "report.pdf", tags: [] });
    expect(result.success).toBe(true);
    expect(mockCreate.mock.calls[0][0].input).toContain("<item_file_name>\nreport.pdf\n</item_file_name>");
  });

  it("rejects signed-out and Free users before calling OpenAI", async () => {
    mockAuth.mockResolvedValueOnce(null);
    expect(await generateDescription(draft)).toMatchObject({ success: false, error: "You're not signed in." });

    mockIsPro.mockResolvedValueOnce(false);
    expect(await generateDescription(draft)).toMatchObject({ success: false, code: "pro_required" });
    expect(mockRateLimit).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("validates input before rate limiting", async () => {
    const result = await generateDescription({ ...draft, title: " " });
    expect(result).toMatchObject({ success: false, error: "Add a title first" });
    expect(mockRateLimit).not.toHaveBeenCalled();
  });

  it("returns the per-user limit message without calling OpenAI", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, remaining: 0, reset: Date.now() + 60_000 });
    expect(await generateDescription(draft)).toMatchObject({ success: false, code: "rate_limited" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("fails on empty or incomplete replies", async () => {
    const noDescription = { success: false, error: "Couldn't generate a description for this item." };
    mockCreate.mockResolvedValueOnce(reply("   "));
    expect(await generateDescription(draft)).toMatchObject(noDescription);
    mockCreate.mockResolvedValueOnce(reply("Debounces a", "incomplete"));
    expect(await generateDescription(draft)).toMatchObject(noDescription);
  });

  it("maps OpenAI errors to friendly messages", async () => {
    mockCreate.mockRejectedValueOnce(new OpenAI.APIError(500, undefined, "internal details", new Headers()));
    const result = await generateDescription(draft);
    expect(result.error).toBe("The AI service had a problem. Please try again.");
  });
});

describe("explainCode", () => {
  const code = { typeName: "command", title: "List files", language: "bash", content: "ls -la" };

  beforeEach(() => {
    mockCreate.mockResolvedValue(reply("\nLists **all** files.\n\n- `-l` long format\n"));
  });

  it("returns the markdown explanation using the explain rate limit", async () => {
    const result = await explainCode(code);

    expect(result).toEqual({ success: true, data: "Lists **all** files.\n\n- `-l` long format", error: null });
    expect(mockRateLimit).toHaveBeenNthCalledWith(1, "aiExplain", "user_1", { failClosed: true });
    expect(mockRateLimit).toHaveBeenNthCalledWith(2, "aiDaily", "global", { failClosed: true });
    const request = mockCreate.mock.calls[0][0];
    expect(request).toMatchObject({ model: "test-model", reasoning: { effort: "low" }, store: false, max_output_tokens: 800 });
    expect(request.text).toBeUndefined();
    expect(request.input).toMatch(/^Explain this terminal command\./);
    expect(request.input).toContain("<item_content>\nls -la\n</item_content>");
  });

  it("sends at most 6,000 characters of code", async () => {
    await explainCode({ ...code, typeName: "snippet", content: "y".repeat(10_000) });
    const prompt = mockCreate.mock.calls[0][0].input as string;
    expect(prompt).toContain("y".repeat(6_000));
    expect(prompt).not.toContain("y".repeat(6_001));
  });

  it("rejects signed-out and Free users before rate limiting or calling OpenAI", async () => {
    mockAuth.mockResolvedValueOnce(null);
    expect(await explainCode(code)).toMatchObject({ success: false, error: "You're not signed in." });

    mockIsPro.mockResolvedValueOnce(false);
    expect(await explainCode(code)).toMatchObject({ success: false, error: "AI features require Pro.", code: "pro_required" });
    expect(mockRateLimit).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("only explains non-empty snippets and commands", async () => {
    expect(await explainCode({ ...code, typeName: "note" })).toMatchObject({
      success: false,
      error: "Only snippets and commands can be explained.",
    });
    expect(await explainCode({ ...code, content: "  \n" })).toMatchObject({
      success: false,
      error: "There's no code to explain.",
    });
    expect(mockRateLimit).not.toHaveBeenCalled();
  });

  it("returns the per-user limit message without using the daily cap", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, remaining: 0, reset: Date.now() + 60_000 });
    expect(await explainCode(code)).toMatchObject({ success: false, code: "rate_limited" });
    expect(mockRateLimit).toHaveBeenCalledTimes(1);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns the shared daily cap message", async () => {
    mockRateLimit.mockResolvedValueOnce(ok).mockResolvedValueOnce({ success: false, remaining: 0, reset: 0 });
    expect(await explainCode(code)).toEqual({
      success: false,
      data: null,
      error: "Today's AI limit is used up. Try again tomorrow.",
      code: "daily_limit",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("fails on empty or incomplete replies", async () => {
    const noExplanation = { success: false, error: "Couldn't explain this code." };
    mockCreate.mockResolvedValueOnce(reply("  "));
    expect(await explainCode(code)).toMatchObject(noExplanation);
    mockCreate.mockResolvedValueOnce(reply("Lists", "incomplete"));
    expect(await explainCode(code)).toMatchObject(noExplanation);
  });

  it("maps OpenAI errors to friendly messages", async () => {
    mockCreate.mockRejectedValueOnce(new OpenAI.RateLimitError(429, undefined, "slow down", new Headers()));
    expect((await explainCode(code)).error).toBe("AI is busy right now. Please try again in a minute.");
  });
});

describe("explainDemoItem", () => {
  const mockDemoUserId = vi.mocked(getDemoUserId);
  const mockItemDetail = vi.mocked(getItemDetail);
  const demoItem = (overrides: Partial<ItemDetail> = {}) =>
    ({
      id: "item_1",
      title: "Align reads",
      language: "bash",
      content: "bwa mem ref.fa reads.fq > out.sam",
      type: { name: "command" },
      ...overrides,
    }) as ItemDetail;

  beforeEach(() => {
    mockAuth.mockResolvedValue(null);
    mockDemoUserId.mockResolvedValue("demo_user");
    mockItemDetail.mockResolvedValue(demoItem());
    mockCreate.mockResolvedValue(reply("Aligns reads with **BWA-MEM**."));
  });

  it("explains a demo item's code from the database without a session or Pro", async () => {
    const result = await explainDemoItem("item_1");

    expect(result).toEqual({ success: true, data: "Aligns reads with **BWA-MEM**.", error: null });
    expect(mockItemDetail).toHaveBeenCalledWith("demo_user", "item_1");
    expect(mockIsPro).not.toHaveBeenCalled();
    const request = mockCreate.mock.calls[0][0];
    expect(request).toMatchObject({ reasoning: { effort: "low" }, store: false, max_output_tokens: 800 });
    expect(request.input).toMatch(/^Explain this terminal command\./);
    expect(request.input).toContain("<item_content>\nbwa mem ref.fa reads.fq > out.sam\n</item_content>");
  });

  it("checks the per-IP limit, the guest daily cap, then the global daily cap, failing closed", async () => {
    await explainDemoItem("item_1");

    expect(mockRateLimit).toHaveBeenCalledTimes(3);
    expect(mockRateLimit).toHaveBeenNthCalledWith(1, "aiGuestHourly", "203.0.113.7", { failClosed: true });
    expect(mockRateLimit).toHaveBeenNthCalledWith(2, "aiGuestDaily", "global", { failClosed: true });
    expect(mockRateLimit).toHaveBeenNthCalledWith(3, "aiDaily", "global", { failClosed: true });
  });

  it("returns not found for missing, empty or non-demo ids before rate limiting", async () => {
    const notFound = { success: false, error: "Item not found." };
    expect(await explainDemoItem("  ")).toMatchObject(notFound);

    mockItemDetail.mockResolvedValueOnce(null);
    expect(await explainDemoItem("someone_elses_item")).toMatchObject(notFound);

    mockDemoUserId.mockResolvedValueOnce(null);
    expect(await explainDemoItem("item_1")).toMatchObject(notFound);

    expect(mockRateLimit).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("only explains non-empty snippets and commands", async () => {
    mockItemDetail.mockResolvedValueOnce(demoItem({ type: { name: "note" } as ItemDetail["type"] }));
    expect(await explainDemoItem("item_1")).toMatchObject({ success: false, error: "Only snippets and commands can be explained." });

    mockItemDetail.mockResolvedValueOnce(demoItem({ content: null }));
    expect(await explainDemoItem("item_1")).toMatchObject({ success: false, error: "There's no code to explain." });

    expect(mockRateLimit).not.toHaveBeenCalled();
  });

  it("returns the per-IP limit message without using the daily caps", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, remaining: 0, reset: Date.now() + 60_000 });
    expect(await explainDemoItem("item_1")).toMatchObject({ success: false, code: "rate_limited" });
    expect(mockRateLimit).toHaveBeenCalledTimes(1);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns the guest daily cap message without using the global cap", async () => {
    mockRateLimit.mockResolvedValueOnce(ok).mockResolvedValueOnce({ success: false, remaining: 0, reset: 0 });
    const result = await explainDemoItem("item_1");
    expect(result).toMatchObject({ success: false, code: "daily_limit" });
    expect(result.error).toMatch(/demo AI limit/);
    expect(mockRateLimit).toHaveBeenCalledTimes(2);
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns the global daily cap message", async () => {
    mockRateLimit.mockResolvedValueOnce(ok).mockResolvedValueOnce(ok).mockResolvedValueOnce({ success: false, remaining: 0, reset: 0 });
    expect(await explainDemoItem("item_1")).toMatchObject({
      success: false,
      error: "Today's AI limit is used up. Try again tomorrow.",
      code: "daily_limit",
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("refuses when the limiter is unavailable", async () => {
    mockRateLimit.mockResolvedValueOnce({ success: false, unavailable: true, remaining: 0, reset: 0 });
    expect(await explainDemoItem("item_1")).toMatchObject({ success: false, code: "unavailable" });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns unavailable when loading the item fails", async () => {
    mockItemDetail.mockRejectedValueOnce(new Error("db down"));
    expect(await explainDemoItem("item_1")).toMatchObject({ success: false, code: "unavailable" });
  });

  it("maps OpenAI errors and empty replies", async () => {
    mockCreate.mockRejectedValueOnce(new OpenAI.RateLimitError(429, undefined, "slow down", new Headers()));
    expect((await explainDemoItem("item_1")).error).toBe("AI is busy right now. Please try again in a minute.");

    mockCreate.mockResolvedValueOnce(reply(" "));
    expect(await explainDemoItem("item_1")).toMatchObject({ success: false, error: "Couldn't explain this code." });
  });
});

// Cost protection: every AI path counts against the shared global daily cap and stops there.
describe("global daily AI cap", () => {
  const demoItem = {
    id: "item_1",
    title: "List files",
    language: "bash",
    content: "ls -la",
    type: { name: "command" },
  } as ItemDetail;

  const calls: [string, () => Promise<{ success: boolean; code?: string }>][] = [
    ["generateAutoTags", () => generateAutoTags(input)],
    ["generateDescription", () => generateDescription(input)],
    ["explainCode", () => explainCode({ typeName: "command", title: "List files", language: "bash", content: "ls -la" })],
    ["explainDemoItem", () => explainDemoItem("item_1")],
  ];

  beforeEach(() => {
    vi.mocked(getDemoUserId).mockResolvedValue("demo_user");
    vi.mocked(getItemDetail).mockResolvedValue(demoItem);
    mockRateLimit.mockImplementation(async (name) =>
      name === "aiDaily" ? { success: false, remaining: 0, reset: 0 } : ok,
    );
  });

  it.each(calls)("%s checks aiDaily last, fails closed, and never calls OpenAI when it is used up", async (_name, call) => {
    expect(await call()).toMatchObject({ success: false, code: "daily_limit" });
    expect(mockRateLimit).toHaveBeenLastCalledWith("aiDaily", "global", { failClosed: true });
    for (const [, , options] of mockRateLimit.mock.calls) expect(options).toEqual({ failClosed: true });
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
