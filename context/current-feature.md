# Current Feature

## Status

Completed

## Goals

## Notes

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-11-13** — Initial Next.js setup: Next.js 16.4 (App Router), React 19.3, TypeScript (strict), Tailwind CSS 4.3, ESLint. Removed starter boilerplate, added `CLAUDE.md` and `context/` docs. Pushed to GitHub (`main`).
- **2026-11-13** — Dashboard UI Phase 1 (completed, branch `feature/dashboard-phase-1`): shadcn/ui (base-nova, neutral) with Button + Input, `/dashboard` route with layout (top bar, sidebar/main placeholders), dark mode by default via `dark` class on `<html>`.
- **2026-11-13** — Dashboard UI Phase 2 (completed, branch `feature/dashboard-phase-2`): shadcn Sidebar (icon-collapsible, Sheet drawer on mobile) with brand header + "Navigation" row holding the toggle (top bar trigger shown on mobile only), item types linking to `/items/[slug]` with colors and counts, collapsible "Collections" section (Favorites + Recent, recent ranked by item `lastUsedAt`), user avatar footer linking to `/settings`. Theme: main `#09090b`, sidebar `#18181b`, borders `#27272a`. Added avatar, collapsible, sheet, tooltip, separator, skeleton; `useIsMobile` rewritten with `useSyncExternalStore`.
- **2026-11-14** — Dashboard UI Phase 3 (completed, branch `feature/dashboard-phase-3`): `/dashboard` main area as server components — header, 4 stats cards (items, collections, favorite items, favorite collections), 6 recent collections (left border colored by dominant item type, type icons, favorite star, links to `/collections/[id]`), pinned items, and 10 recent items (`lastUsedAt`, falling back to `createdAt`). Item cards show type icon, pin/favorite markers, description, tags and date. Added shadcn Card + Badge; `item-type-styles` extended with border/background classes; helpers in `src/lib/collections.ts` and `src/lib/items.ts`.
- **2026-11-14** — Database Setup (completed, branch `feature/database-setup`): Prisma 7.10 with Neon PostgreSQL. `prisma-client` generator → `src/generated/prisma` (gitignored, generated on `postinstall`); connection in `prisma.config.ts` (`dotenv` loaded explicitly; CLI uses `DIRECT_URL`, read via `process.env` so `prisma generate` works without a DB). Schema from project overview incl. Auth.js models, cascade deletes, `SetNull` on collection default type, `Restrict` on item type, FK/query indexes. Initial migration `20261114105952_init` applied to the Neon dev branch (never `db push`). `src/lib/prisma.ts` singleton (server-only) using `@prisma/adapter-neon` over pooled `DATABASE_URL`. Idempotent seed `prisma/seed.mts` (run with `npx prisma db seed`) upserts the 7 system item types from `src/lib/constants/item-types.ts` with stable ids `system_<name>`. Scripts: `db:generate`, `db:migrate`, `db:status`. Production: `prisma migrate deploy` then `prisma db seed`.
- **2026-11-14** — Seed Data (completed, branch `feature/seed-data`): `prisma/seed.mts` rewritten per `context/features/seed-spec.md`, with content in `prisma/seed-data.mts` (imported as `./seed-data.mjs`; tsx doesn't resolve extensionless `.mts`). Seeds 7 system types (upsert by `system_<name>`), demo user `demo@devstash.io` (upsert by email, password hashed with `bcryptjs` 12 rounds, `emailVerified` now, not Pro), and 5 collections with 18 items and 27 per-user tags (React Patterns, AI Workflows, DevOps, Terminal Commands, Design Resources). Idempotent: the demo user's items/collections/tags are deleted and recreated each run. Some items/collections favorited/pinned with `lastUsedAt` offsets for the dashboard. Added `bcryptjs`. `npm run db:test` now also shows the demo user (checks the password hash), its collections with items, tags and flags, and totals. Dashboard still reads `src/lib/mock-data.ts`.
