"use server";

import OpenAI from "openai";

import { headers } from "next/headers";

import { auth } from "@/auth";
import { EXPLAIN_INSTRUCTIONS, formatExplainPrompt, parseExplanation } from "@/lib/ai/explain";
import { AI_MODEL, getOpenAI } from "@/lib/ai/openai";
import { SUMMARY_INSTRUCTIONS, formatSummaryPrompt, parseSummary } from "@/lib/ai/summary";
import { TAG_INSTRUCTIONS, formatTagPrompt, parseTagSuggestions } from "@/lib/ai/tags";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import { getItemDetail } from "@/lib/db/items";
import { isProUser } from "@/lib/db/plan";
import { getClientIp, rateLimit, rateLimitMessage, type RateLimitName } from "@/lib/rate-limit";
import { firstIssueMessage } from "@/lib/validations/errors";
import { getDemoUserId } from "@/lib/workspace-user";
import {
  aiDescriptionSchema,
  autoTagsSchema,
  explainCodeSchema,
  type AiDescriptionInput,
  type AutoTagsInput,
  type ExplainCodeData,
  type ExplainCodeInput,
} from "@/lib/validations/ai";
import type { AiErrorCode, AiResult } from "@/types/ai";

const AI_MESSAGES = {
  unavailable: "AI features are temporarily unavailable. Please try again later.",
  dailyLimit: "Today's AI limit is used up. Try again tomorrow.",
  busy: "AI is busy right now. Please try again in a minute.",
  failed: "The AI service had a problem. Please try again.",
  noTags: "Couldn't generate tag suggestions for this item.",
  noDescription: "Couldn't generate a description for this item.",
  noExplanation: "Couldn't explain this code.",
  guestDailyLimit: "Today's demo AI limit is used up. Sign up to use AI in your own workspace, or try again tomorrow.",
  notFound: "Item not found.",
} as const;

function failure<T>(error: string, code?: AiErrorCode): AiResult<T> {
  return { success: false, data: null, error, code };
}

interface LimitStep {
  rule: RateLimitName;
  key: string;
  // Message for a daily cap; without it the refusal is a "try again in N minutes" rate limit.
  dailyMessage?: string;
}

// Checks each limit in order and stops at the first refusal, so later (wider) caps aren't used up.
async function checkLimits<T>(steps: LimitStep[]): Promise<AiResult<T> | null> {
  for (const { rule, key, dailyMessage } of steps) {
    const result = await rateLimit(rule, key, { failClosed: true });
    if (result.unavailable) return failure(AI_MESSAGES.unavailable, "unavailable");
    if (!result.success) {
      return dailyMessage ? failure(dailyMessage, "daily_limit") : failure(rateLimitMessage(result.reset), "rate_limited");
    }
  }
  return null;
}

const GLOBAL_DAILY: LimitStep = { rule: "aiDaily", key: "global", dailyMessage: AI_MESSAGES.dailyLimit };

// Per-feature limit, then the shared daily cap (checked second, so hourly refusals don't use it up).
function checkAiRateLimits<T>(rule: RateLimitName, userId: string): Promise<AiResult<T> | null> {
  return checkLimits<T>([{ rule, key: userId }, GLOBAL_DAILY]);
}

// Raw OpenAI errors are logged, never returned.
function aiErrorMessage(error: unknown): string {
  console.error("OpenAI request failed", error);
  if (error instanceof OpenAI.RateLimitError) return AI_MESSAGES.busy;
  if (error instanceof OpenAI.APIError) return AI_MESSAGES.failed;
  return AI_MESSAGES.unavailable;
}

// Signed-in Pro user's id, or the failure to return. The plan is read from the DB, not the session.
async function requireProUser<T>(): Promise<{ userId: string } | { failure: AiResult<T> }> {
  const session = await auth();
  if (!session?.user?.id) return { failure: failure("You're not signed in.") };
  const userId = session.user.id;

  try {
    if (!(await isProUser(userId))) return { failure: failure(PLAN_MESSAGES.aiRequiresPro, "pro_required") };
  } catch (error) {
    console.error("Checking the plan for AI failed", error);
    return { failure: failure(AI_MESSAGES.unavailable, "unavailable") };
  }
  return { userId };
}

// Suggests 3–5 new tags for an item's draft fields. Order: auth → Pro → input → rate limits → OpenAI.
export async function generateAutoTags(input: AutoTagsInput): Promise<AiResult<string[]>> {
  const user = await requireProUser<string[]>();
  if ("failure" in user) return user.failure;
  const { userId } = user;

  const parsed = autoTagsSchema.safeParse(input);
  if (!parsed.success) return failure(firstIssueMessage(parsed.error));
  const item = parsed.data;

  const limited = await checkAiRateLimits<string[]>("aiTags", userId);
  if (limited) return limited;

  try {
    const response = await getOpenAI().responses.create({
      model: AI_MODEL,
      reasoning: { effort: "none" },
      store: false,
      max_output_tokens: 200,
      instructions: TAG_INSTRUCTIONS,
      input: formatTagPrompt(item),
      text: { format: { type: "json_object" } },
    });
    if (response.status === "incomplete") {
      console.error("AI tag response incomplete", response.incomplete_details);
      return failure(AI_MESSAGES.noTags);
    }

    const tags = parseTagSuggestions(response.output_text, item.tags);
    if (!tags) {
      console.error("AI tag response could not be parsed", response.output_text);
      return failure(AI_MESSAGES.noTags);
    }
    return { success: true, data: tags, error: null };
  } catch (error) {
    return failure(aiErrorMessage(error));
  }
}

// Writes a 1–2 sentence description from an item's draft fields. Same order as generateAutoTags.
export async function generateDescription(input: AiDescriptionInput): Promise<AiResult<string>> {
  const user = await requireProUser<string>();
  if ("failure" in user) return user.failure;
  const { userId } = user;

  const parsed = aiDescriptionSchema.safeParse(input);
  if (!parsed.success) return failure(firstIssueMessage(parsed.error));

  const limited = await checkAiRateLimits<string>("aiSummary", userId);
  if (limited) return limited;

  try {
    const response = await getOpenAI().responses.create({
      model: AI_MODEL,
      reasoning: { effort: "none" },
      store: false,
      max_output_tokens: 300,
      instructions: SUMMARY_INSTRUCTIONS,
      input: formatSummaryPrompt(parsed.data),
    });
    if (response.status === "incomplete") {
      console.error("AI description response incomplete", response.incomplete_details);
      return failure(AI_MESSAGES.noDescription);
    }

    const description = parseSummary(response.output_text);
    if (!description) {
      console.error("AI description response was empty");
      return failure(AI_MESSAGES.noDescription);
    }
    return { success: true, data: description, error: null };
  } catch (error) {
    return failure(aiErrorMessage(error));
  }
}

// Explains a snippet or command as markdown (~200–300 words). Same order as generateAutoTags; not saved.
export async function explainCode(input: ExplainCodeInput): Promise<AiResult<string>> {
  const user = await requireProUser<string>();
  if ("failure" in user) return user.failure;
  const { userId } = user;

  const parsed = explainCodeSchema.safeParse(input);
  if (!parsed.success) return failure(firstIssueMessage(parsed.error));

  const limited = await checkAiRateLimits<string>("aiExplain", userId);
  if (limited) return limited;

  return requestExplanation(parsed.data);
}

// Guest "Explain" in the public /demo. The code is read from the database (never sent by the browser)
// and only demo-owned snippets/commands qualify. Limits: per IP, all guests per day, then the global cap.
export async function explainDemoItem(itemId: string): Promise<AiResult<string>> {
  if (typeof itemId !== "string" || !itemId.trim()) return failure(AI_MESSAGES.notFound);

  let item;
  try {
    const demoUserId = await getDemoUserId();
    item = demoUserId ? await getItemDetail(demoUserId, itemId) : null;
  } catch (error) {
    console.error("Loading the demo item for AI failed", error);
    return failure(AI_MESSAGES.unavailable, "unavailable");
  }
  if (!item) return failure(AI_MESSAGES.notFound);

  const parsed = explainCodeSchema.safeParse({
    typeName: item.type.name,
    title: item.title,
    language: item.language,
    content: item.content ?? "",
  });
  if (!parsed.success) return failure(firstIssueMessage(parsed.error));

  const ip = getClientIp(await headers());
  const limited = await checkLimits<string>([
    { rule: "aiGuestHourly", key: ip },
    { rule: "aiGuestDaily", key: "global", dailyMessage: AI_MESSAGES.guestDailyLimit },
    GLOBAL_DAILY,
  ]);
  if (limited) return limited;

  return requestExplanation(parsed.data);
}

// Shared OpenAI request for explainCode and explainDemoItem (input already validated).
async function requestExplanation(code: ExplainCodeData): Promise<AiResult<string>> {
  try {
    const response = await getOpenAI().responses.create({
      model: AI_MODEL,
      reasoning: { effort: "low" },
      store: false,
      max_output_tokens: 800,
      instructions: EXPLAIN_INSTRUCTIONS,
      input: formatExplainPrompt(code),
    });
    if (response.status === "incomplete") {
      console.error("AI explanation response incomplete", response.incomplete_details);
      return failure(AI_MESSAGES.noExplanation);
    }

    const explanation = parseExplanation(response.output_text);
    if (!explanation) {
      console.error("AI explanation response was empty");
      return failure(AI_MESSAGES.noExplanation);
    }
    return { success: true, data: explanation, error: null };
  } catch (error) {
    return failure(aiErrorMessage(error));
  }
}
