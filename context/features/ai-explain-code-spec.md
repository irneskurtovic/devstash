# AI Explain Code

## Overview

Add AI-powered code explanation for snippets and commands in the item drawer using the OpenAI **`gpt-6-luna`** model (read from `AI_MODEL` / `OPENAI_MODEL`). These are the two item types where explanation adds value — actual code and terminal commands. Other types (prompts, notes, links, files, images) are already human-readable or non-code. Pro-only feature. Explanation displays inline via a tab interface in the code editor, not as a separate panel.

## Requirements

- Create an `explainCode` server action with auth, Pro gating, Zod validation, rate limiting (no streaming)
- Use `AI_MODEL` with `reasoning: { effort: "low" }`, `store: false`, `max_output_tokens: 800`
- Return plain markdown text (no JSON mode)
- Truncate code to 6000 chars before the API call
- Rate limits: `aiExplain` 10 requests/hour per user, counted toward the shared 40/day AI cap (same "Today's AI limit is used up. Try again tomorrow." message)
- Reuse the shared AI helpers from auto-tagging (OpenAI client, access check, error mapping)
- Add "Explain" button (Sparkles icon) to code editor window controls header (next to Copy button)
- Only show for snippet and command types in the item drawer (not in create/edit forms)
- After generating, show Code/Explain tabs in the editor header to toggle between views
- Render explanation as markdown in the same container space as the code editor, using the existing `react-markdown` setup (no raw HTML)
- Explanation should be concise (~200-300 words) covering what the code does and key concepts
- Keep the generated explanation in component state while the drawer is open: switching between Code and Explain tabs must not send a new request
- Loading state: Loader2 spinner while generating
- Pro gating in UI: hide the Explain button for Free users, the same way as Suggest Tags (use the existing `useIsPro()` from `PlanProvider`)
- Error handling via toast (Pro gating, rate limit, AI service errors)
- Follow existing patterns
- Unit tests for server action (OpenAI mocked, no real API calls)

## Notes

- Explanations are not saved to the database — regenerated when the item is opened again (not on every tab switch)
- Not available in create/edit forms, only in the item drawer read view
- `isPro` is available on the client via `useIsPro()` from `PlanProvider`; server-side enforcement uses `isProUser(userId)` from the database
- OpenAI Free tier allows 50 requests/day for the whole account, so test in the browser with at most 2–3 real requests
- See `docs/ai-integration-plan.md` for full architectural context
