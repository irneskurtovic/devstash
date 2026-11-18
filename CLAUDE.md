# DevStash
A developer knowledge hub for snippets, commands, prompts, notes, files, images, links and custom types.


@AGENTS.md

## Context Files

Read the following to get the full context of the project: 

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/current-feature.md




## Commands

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` — production build (also runs type checking)
- `npm run start` — serve the production build
- `npm test` — run unit tests once (Vitest; server actions, utilities and API route handlers, see `context/coding-standards.md`)
- `npm run test:watch` — run Vitest in watch mode
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, extends `eslint-config-next` core-web-vitals + typescript)
- `npm run db:generate` — generate the Prisma client into `src/generated/prisma` (also runs on `postinstall`)
- `npm run db:migrate` — create and apply a migration (`prisma migrate dev`; never `db push`)
- `npm run db:status` — check migrations are in sync (`prisma migrate status`)
- `npm run db:test` — print the demo user's data from the database (`scripts/test-db.ts`)
- `npx prisma db seed` — seed system item types, plus the Pro demo user and its bioinformatics showcase (incl. R2 files from `prisma/seed-files/`) when `SEED_DEMO=true` (`prisma/seed.mts`, idempotent; resets the showcase, so in production only as a deliberate one-off)

## Neon Database (MCP)

When using the Neon MCP tools, always target:

- **Project:** DevStash (`noisy-bonus-97226924`)
- **Branch:** `development` (`br-wild-smoke-b9xpbtj4`)
- **Database:** `neondb`

Rules:

- Always pass `project_id` and `branch_id` explicitly on every call. Never omit `branch_id`, because the project's default branch is **production**.
- **Never touch the `production` branch (`br-ancient-surf-b9s88cc7`)** unless I explicitly say "production" in my request. This covers reads, queries, schema changes and branch operations.
- If a request is ambiguous about which branch to use, use `development`.
- Ask before running anything destructive (DELETE, DROP, TRUNCATE, UPDATE without a narrow WHERE, deleting or resetting branches), even on `development`.
- Schema changes still go through `prisma migrate dev`, never through MCP SQL.


## Stack and versions

Next.js 16.4 (App Router), React 19.3, TypeScript (strict), Tailwind CSS 4.3. These are newer than most training data — per AGENTS.md, check `node_modules/next/dist/docs/` (`01-app/`, `03-architecture/`) before using Next.js APIs rather than relying on memory.

