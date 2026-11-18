"use server";

import OpenAI from "openai";

import { auth } from "@/auth";
import { AI_MODEL, getOpenAI } from "@/lib/ai/openai";
import { TAG_INSTRUCTIONS, formatTagPrompt, parseTagSuggestions } from "@/lib/ai/tags";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import { isProUser } from "@/lib/db/plan";
import { rateLimit, rateLimitMessage, type RateLimitName } from "@/lib/rate-limit";
import { firstIssueMessage } from "@/lib/validations/errors";
import { autoTagsSchema, type AutoTagsInput } from "@/lib/validations/ai";
import type { AiErrorCode, AiResult } from "@/types/ai";

const AI_MESSAGES = {
  unavailable: "AI features are temporarily unavailable. Please try again later.",
  dailyLimit: "Today's AI limit is used up. Try again tomorrow.",
  busy: "AI is busy right now. Please try again in a minute.",
  failed: "The AI service had a problem. Please try again.",
  noTags: "Couldn't generate tag suggestions for this item.",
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

// Suggests 3–5 new tags for an item's draft fields. Order: auth → Pro → input → rate limits → OpenAI.
export async function generateAutoTags(input: AutoTagsInput): Promise<AiResult<string[]>> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");
  const userId = session.user.id;

  try {
    if (!(await isProUser(userId))) return failure(PLAN_MESSAGES.aiRequiresPro, "pro_required");
  } catch (error) {
    console.error("Checking the plan for AI tags failed", error);
    return failure(AI_MESSAGES.unavailable, "unavailable");
  }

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
