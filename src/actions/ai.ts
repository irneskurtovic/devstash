"use server";

import OpenAI from "openai";

import { auth } from "@/auth";
import { EXPLAIN_INSTRUCTIONS, formatExplainPrompt, parseExplanation } from "@/lib/ai/explain";
import { AI_MODEL, getOpenAI } from "@/lib/ai/openai";
import { SUMMARY_INSTRUCTIONS, formatSummaryPrompt, parseSummary } from "@/lib/ai/summary";
import { TAG_INSTRUCTIONS, formatTagPrompt, parseTagSuggestions } from "@/lib/ai/tags";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import { isProUser } from "@/lib/db/plan";
import { rateLimit, rateLimitMessage, type RateLimitName } from "@/lib/rate-limit";
import { firstIssueMessage } from "@/lib/validations/errors";
import {
  aiDescriptionSchema,
  autoTagsSchema,
  explainCodeSchema,
  type AiDescriptionInput,
  type AutoTagsInput,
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
} as const;

function failure<T>(error: string, code?: AiErrorCode): AiResult<T> {
  return { success: false, data: null, error, code };
}

// Per-feature limit, then the shared daily cap (checked second, so hourly refusals don't use it up).
async function checkAiRateLimits<T>(rule: RateLimitName, userId: string): Promise<AiResult<T> | null> {
  const perUser = await rateLimit(rule, userId, { failClosed: true });
  if (perUser.unavailable) return failure(AI_MESSAGES.unavailable, "unavailable");
  if (!perUser.success) return failure(rateLimitMessage(perUser.reset), "rate_limited");

  const daily = await rateLimit("aiDaily", "global", { failClosed: true });
  if (daily.unavailable) return failure(AI_MESSAGES.unavailable, "unavailable");
  if (!daily.success) return failure(AI_MESSAGES.dailyLimit, "daily_limit");
  return null;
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

  try {
    const response = await getOpenAI().responses.create({
      model: AI_MODEL,
      reasoning: { effort: "low" },
      store: false,
      max_output_tokens: 800,
      instructions: EXPLAIN_INSTRUCTIONS,
      input: formatExplainPrompt(parsed.data),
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
