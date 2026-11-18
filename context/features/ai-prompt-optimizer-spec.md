# AI Prompt Optimizer

## Goals

- Pro users get a ghost "Optimize" button (Sparkles icon, Loader2 spinner while generating) in the markdown editor header next to Copy, only in the item drawer's read view for **prompt** items (not notes, not create/edit forms), mirroring "Explain" on snippets/commands
- Hidden for Free users via `useIsPro()` (same as Suggest Tags / Explain)
- New `optimizePrompt` server action in `src/actions/ai.ts`: shared `requireProUser` (auth → Pro from the DB) → Zod schema (item must be a prompt, non-empty content within the content limit) → new `aiOptimize` rate limit (10/hour per user) then the shared `aiDaily` cap → Responses API, returns `AiResult<string>`
- The model reviews the current prompt and refines it only if needed (clarity, structure, specificity, constraints, output format), keeping the author's intent, variables/placeholders and language; returns the full optimized prompt as plain text/markdown (no JSON mode, no commentary)
- If the prompt is already good, say so (e.g. "This prompt already looks good." toast) instead of offering an identical copy
- After generating, show the optimized prompt for review in the editor's space (Original / Optimized tabs, like Code / Explain) with **Use this prompt** and **Discard** buttons asking the user whether to apply it
- "Use this prompt" saves it as the item's content through the existing `updateItem` action (ownership, validation unchanged), updates the open drawer via `ItemDrawerProvider`, toasts "Prompt updated" and `router.refresh()`; "Discard" returns to the original with nothing saved
- Optimized result kept in component state only while the drawer is open (switching tabs never re-requests); keyed by item id + `updatedAt` so another item or a saved edit starts fresh
- Errors via toast (Pro gating, rate limit, AI service errors, empty/incomplete replies → "Couldn't optimize this prompt.")
- Unit tests for the server action and prompt helpers (OpenAI mocked, no real API calls)

## Notes

- Inline feature request: "Implement prompt optimization for the prompt types. It should look at the current prompt and refine if needed, then ask the user if they want to use that updated prompt. Put the "Optimize" button in the header, much like the "Explain" button in the snippets and commands."
- Follow the AI Explain Code pattern: `ExplainableCodeEditor` → a markdown counterpart (e.g. `OptimizablePromptEditor`) using `EditorFrame`'s `actions` slot, `ModeTabs` and `MarkdownPreview`; `ItemDrawerContent` renders it for prompts, notes keep the plain read-only `MarkdownEditor`
- Helpers in `src/lib/ai/optimize.ts` (`OPTIMIZE_INSTRUCTIONS`, `formatOptimizePrompt`, `parseOptimizedPrompt`), reusing `truncateContent` / `formatPromptFields` from `src/lib/ai/prompt.ts`; suggested settings `reasoning.effort: "low"`, `store: false`, `max_output_tokens` ~1,500; result capped at the content field limit
- Prompt content sent to the model should be truncated (e.g. 6,000 chars like explain); if the prompt was truncated, don't offer to replace the full content with a shortened version (reject or skip apply)
- Reuse the shared OpenAI client, error mapping and `aiDaily` cap ("Today's AI limit is used up. Try again tomorrow.")
- Saving reuses `updateItem` with the item's existing fields so only content changes; drawer edit mode stays separate
- OpenAI Free tier allows 50 requests/day for the whole account: test in the browser with at most 2–3 real requests
- No DB changes

