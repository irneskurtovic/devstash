import "server-only";

import OpenAI from "openai";

// The only place the model name lives; override with OPENAI_MODEL.
export const AI_MODEL = process.env.OPENAI_MODEL || "gpt-6-luna";

let client: OpenAI | null = null;

// One shared client. Fails fast for a UI action instead of the SDK's 10-minute timeout and 2 retries.
export function getOpenAI(): OpenAI {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY is not set.");
  client ??= new OpenAI({ timeout: 30_000, maxRetries: 1 });
  return client;
}
