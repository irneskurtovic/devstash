# Current Feature

Dashboard UI Phase 3 — main area content: stats cards, recent collections, pinned items and recent items. Phase 3 of 3.

## Status

In Progress

## Goals

- Main area to the right of the sidebar
- 4 stats cards at the top: number of items, collections, favorite items and favorite collections (not in screenshot)
- Recent collections
- Pinned items
- 10 recent items

## Notes

- Spec: `context/features/dashboard-phase-3-spec.md`
- Visual reference: `context/screenshots/dashboard-ui-main.png`
- Use data from `src/lib/mock-data.ts` (import directly until the database is implemented)
- Related: `context/project-overview.md`, `context/features/dashboard-phase-1-spec.md`, `context/features/dashboard-phase-2-spec.md`

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-11-13** — Initial Next.js setup: Next.js 16.4 (App Router), React 19.3, TypeScript (strict), Tailwind CSS 4.3, ESLint. Removed starter boilerplate, added `CLAUDE.md` and `context/` docs. Pushed to GitHub (`main`).
- **2026-11-13** — Dashboard UI Phase 1 (completed, branch `feature/dashboard-phase-1`): shadcn/ui (base-nova, neutral) with Button + Input, `/dashboard` route with layout (top bar, sidebar/main placeholders), dark mode by default via `dark` class on `<html>`.
- **2026-11-13** — Dashboard UI Phase 2 (completed, branch `feature/dashboard-phase-2`): shadcn Sidebar (icon-collapsible, Sheet drawer on mobile) with brand header + "Navigation" row holding the toggle (top bar trigger shown on mobile only), item types linking to `/items/[slug]` with colors and counts, collapsible "Collections" section (Favorites + Recent, recent ranked by item `lastUsedAt`), user avatar footer linking to `/settings`. Theme: main `#09090b`, sidebar `#18181b`, borders `#27272a`. Added avatar, collapsible, sheet, tooltip, separator, skeleton; `useIsMobile` rewritten with `useSyncExternalStore`.
