# AI Auto-Tagging

## Overview

Add AI-powered tag suggestions for items using the OpenAI **`gpt-6-luna`** model (read from `AI_MODEL` / `OPENAI_MODEL`). Users click a "Suggest Tags" button in the tags area, and the AI returns 3-5 freeform tag suggestions based on the item's title and content. Each suggestion has accept/reject controls. Pro-only feature with both UI-level and server-side gating. If this is the first AI feature implemented, it also establishes the OpenAI foundation (client, server action, rate limit config) for subsequent AI features.

## Requirements

- Create OpenAI client utility in `src/lib/ai/openai.ts` (`server-only`) with an `AI_MODEL` constant read from `process.env.OPENAI_MODEL`, defaulting to `gpt-6-luna` (if not already created by a prior AI feature). Never hardcode the model name anywhere else.
- Use the standard `openai` SDK and keep it simple
- Create `generateAutoTags` server action with auth, Pro gating, Zod validation, rate limiting
- Add AI rate limits to the existing rate limit utility (if not already added):
  - `aiTags`: **10 requests/hour** per user
  - shared AI daily cap: **40 requests/day** (stays under the OpenAI Free tier limit of 50 requests/day)
  - **Fail closed in production** (if the rate limiter is unavailable, AI is disabled); fail open only in development
- Add "Suggest Tags" button (Sparkles icon, ghost variant) near the tags input in create item dialog and item drawer edit mode
- Display suggested tags as badges with accept (check) and reject (X) controls per tag
- Accepted tags get added to the item's tag list
- Tags are freeform (not limited to existing tags in the database)
- Truncate content to 2000 chars before API call
- Hide the Suggest Tags button for free users (Pro-only UI gating), using the existing `useIsPro()` from `PlanProvider`
- Error handling via toast (Pro gating, rate limit, AI service errors). When the daily cap is reached, show: "Today's AI limit is used up. Try again tomorrow."
- Follow existing patterns
- Unit tests for server action (OpenAI mocked, no real API calls)

## OpenAI SDK & gpt-6-luna notes

### Use the Responses API (NOT Chat Completions)

```typescript
const response = await client.responses.create({
  model: AI_MODEL, // gpt-6-luna by default
  reasoning: { effort: 'none' }, // Luna defaults to "medium" — always set this explicitly
  store: false, // don't let OpenAI keep the response
  max_output_tokens: 200,
  instructions: 'You are a developer tool assistant...',
  input: 'Suggest 3-5 tags for this snippet...',
  text: {
    format: { type: 'json_object' },
  },
});
const text = response.output_text; // <-- this is where the content is
```

### Key differences from Chat Completions

| Chat Completions | Responses API |
|---|---|
| `client.chat.completions.create()` | `client.responses.create()` |
| `messages: [{ role, content }]` | `instructions` (system) + `input` (user) |
| `response_format: { type: 'json_object' }` | `text: { format: { type: 'json_object' } }` |
| `completion.choices[0].message.content` | `response.output_text` |
| `max_tokens` / `max_completion_tokens` | `max_output_tokens` |

### Gotchas

- **Always set `reasoning: { effort: 'none' }`.** Luna's default effort is `medium`, which adds hidden reasoning tokens to every call and uses up the Free tier token budget faster.
- `max_output_tokens` includes reasoning tokens. If a response comes back `incomplete` because of `max_output_tokens`, raise the limit slightly.
- Use `json_object` format and parse manually (simpler than `zodTextFormat` and proven in the course).
- The model may return `{"tags": ["a", "b"]}` OR `["a", "b"]` — handle both formats.
- After parsing, **validate the result with Zod** (array of strings) and run it through the existing tag rules: trim, lowercase, dedupe, 50-char limit. Drop tags the item already has. Never trust model output more than user input.
- If parsing or validation fails, show "Couldn't generate tag suggestions for this item."
- Never return raw OpenAI error messages to the client; log them on the server and show a friendly toast.

## OpenAI Free tier limits (gpt-6-luna)

| Limit | Value |
|---|---|
| Requests per minute | 10 |
| Requests per day | 50 (shared across the whole OpenAI account) |
| Tokens per minute | 60,000 |

Local testing in the browser uses the same daily quota as the live demo, so avoid testing excessively.

## Notes

- `OPENAI_API_KEY` already in `.env` (and saved as a **Secret** in the hosting env vars). Optional `OPENAI_MODEL` overrides the model.
- `isPro` is available on the client via `useIsPro()` / `usePlanLoaded()` from `PlanProvider` (display only). Server-side enforcement uses `isProUser(userId)` from `src/lib/db/plan.ts`, read from the database.
- Order of checks in the action: auth → Pro → rate limit → OpenAI call, so Free users never use up the rate limit.
- See `docs/ai-integration-plan.md` for full architectural context
