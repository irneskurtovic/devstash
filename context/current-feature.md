# Current Feature

Dashboard UI Phase 1 — shadcn/ui setup, `/dashboard` route, main layout with dark mode by default, top bar, and sidebar/main placeholders. Phase 1 of 3.

## Status

Completed

## Goals

- Initialize shadcn/ui and install the components needed
- Dashboard route at `/dashboard`
- Main dashboard layout and any global styles
- Dark mode by default
- Top bar with search and "New Item" button (display only)
- Placeholders for sidebar and main area: an `h2` with "Sidebar" and one with "Main"

## Notes

- Spec: `context/features/dashboard-phase-1-spec.md`
- Visual reference: `context/screenshots/dashboard-ui-main.png`
- Related: `context/project-overview.md`, `src/lib/mock-data.ts`, `context/features/dashboard-phase-2-spec.md`, `context/features/dashboard-phase-3-spec.md`

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-11-13** — Initial Next.js setup: Next.js 16.4 (App Router), React 19.3, TypeScript (strict), Tailwind CSS 4.3, ESLint. Removed starter boilerplate, added `CLAUDE.md` and `context/` docs. Pushed to GitHub (`main`).
- **2026-11-13** — Dashboard UI Phase 1 (completed, branch `feature/dashboard-phase-1`): shadcn/ui (base-nova, neutral) with Button + Input, `/dashboard` route with layout (top bar, sidebar/main placeholders), dark mode by default via `dark` class on `<html>`.

