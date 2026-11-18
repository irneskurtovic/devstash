# Public Portfolio Showcase — Plan

Turn DevStash into a public portfolio project: every user gets their own workspace, and visitors can browse a read-only bioinformatics showcase at `/demo` without signing in.

Six steps, one branch each, done in this order. Each step is loaded into `context/current-feature.md` when it starts.

| # | Branch | What it does | Depends on |
| - | ------ | ------------ | ---------- |
| 1 | `feature/per-user-data` | Everyone sees and edits only their own data | — |
| 2 | `feature/demo-admin-access` | Only the owner can sign in as demo@devstash.io | 1 |
| 3 | `feature/bioinformatics-seed` | New demo content (Pro demo user, R2 files, generated images) | 2 |
| 4 | `feature/demo-showcase` | Read-only `/demo` workspace for guests | 1, 3 |
| 5 | `feature/demo-guest-ai` | "Explain" for guests in the demo, 15/day shared cap | 4 |
| 6 | `chore/ai-cost-protection` | Verify/lock in the global AI caps and Pro/upload checks | 5 |

---

## 1. Per-user data — `feature/per-user-data`

Today every query is hard-wired to the demo user (`userScope` constant in `src/lib/db/current-user.ts`, `getCurrentItemOwnerId()`, `getUsageOwnerId()`).

- Replace the constant `userScope` with `userScope(userId)`; all db functions in `src/lib/db/` (items, collections, search, favorites, sidebar, dashboard stats) take a `userId` argument.
- One helper `requireUserId()` (session user id or redirect/401) used by pages, server components, actions and API routes.
- Server actions (`items`, `collections`, `ai`) act on `session.user.id`; ownership checks (`ownsCollections`, file keys) use it.
- API routes: `GET /api/items/[id]`, `GET /api/items/[id]/download` and `POST /api/upload` scope by the session user; upload keys become `users/<sessionUserId>/…`.
- Usage limits (`PlanLoader`, Settings → Billing, `createItem` / `createCollection`) count the session user's records; remove `getCurrentItemOwnerId` / `getUsageOwnerId` / `DEMO_USER_EMAIL` scoping.
- New users start empty (registration and GitHub sign-up create no items; system types are shared).
- Tests updated: db/actions tests pass the user id; a test that one user can't read/update/delete another user's item or collection.
- No migration.

## 2. Admin access — `feature/demo-admin-access`

- `DEMO_ADMIN_PASSWORD` env var; credentials `authorize` for demo@devstash.io compares against it (constant-time) and ignores the stored hash. Without the env var, demo sign-in is impossible.
- The seed no longer sets a password for the demo user (removes the hard-coded `12345678`).
- demo@devstash.io is reserved: register (API route) rejects it, GitHub sign-in with that email is refused (`signIn` callback), forgot/reset password, change password and delete account are refused for it.
- Signed in as demo, the owner uses the normal app (not `/demo`) to edit the showcase.
- Tests for the reserved-email checks and the env-password path.

## 3. Bioinformatics seed — `feature/bioinformatics-seed`

- `prisma/seed-data.mts` replaced with bioinformatics content (5 collections; commands, Python snippets, prompts, notes, links as specified), each with a one-line description, tags, a few favorites/pinned and `lastUsedAt` offsets.
- Only real, standard tool syntax (fastqc, multiqc, fastp, bwa mem, samtools, bcftools mpileup | call, bedtools intersect, seqkit stats, mamba env); Python using Biopython, pysam, pandas, matplotlib.
- Example files (`.fasta`, `.fastq`, `.vcf`, `.bed`) committed under `prisma/seed-files/` and uploaded to R2 by the seed (old demo objects removed first, so it stays idempotent).
- Images we generate ourselves as SVG (coverage plot, NGS pipeline diagram) — no web images.
- Demo user is Pro. Re-running the seed resets the showcase (admin edits are lost; documented).
- Seed still only runs the demo part with `SEED_DEMO=true`; production seeding of the demo is an explicit, documented one-off.

## 4. Read-only showcase — `feature/demo-showcase`

- Public routes `/demo`, `/demo/items/[type]`, `/demo/collections`, `/demo/collections/[id]` (outside the proxy matcher), reusing the existing pages' components with the demo user's id.
- A `WorkspaceProvider` (`readOnly`, `basePath`) tells shared components to hide create/edit/delete/favorite/pin/upload/settings controls and to link inside `/demo`.
- Item drawer, search (Cmd+K), copy and downloads work for guests: item detail and download routes allow demo-owned items without a session.
- Banner: "You're viewing a read-only demo. Sign up to create your own workspace." with Sign up / Sign in buttons.
- Homepage "See how it works" → `/demo`.
- Server side: mutations already require a session and only touch the session user's own records, so guests (and other users) can't change demo data; tests assert this.

## 5. Guest AI in the demo — `feature/demo-guest-ai`

- New action `explainDemoItem(itemId)`: loads the snippet/command content from the database (never accepts code from the browser), only for demo-owned items.
- Limits: new `aiGuestDaily` 15/day shared by all guests, plus a small per-IP hourly limit, then the global `aiDaily`; fails closed in production.
- Only "Explain" is shown in `/demo`; Suggest Tags, Describe and future AI features are hidden.

## 6. Cost protection — `chore/ai-cost-protection`

- `aiDaily` is already 40/day keyed globally; confirm every AI path (including guest Explain) counts against it, add tests for that.
- Keep the upload rate limit and Pro checks as they are; add a test if missing.
- Small step; can be folded into step 5 if preferred.

## Notes

- The AI Prompt Optimizer that was loaded before this was saved to `context/features/ai-prompt-optimizer-spec.md` (not lost).
- No DB migrations expected.
