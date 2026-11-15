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
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, extends `eslint-config-next` core-web-vitals + typescript)
- `npm run db:generate` — generate the Prisma client into `src/generated/prisma` (also runs on `postinstall`)
- `npm run db:migrate` — create and apply a migration (`prisma migrate dev`; never `db push`)
- `npm run db:status` — check migrations are in sync (`prisma migrate status`)
- `npm run db:test` — print the demo user's data from the database (`scripts/test-db.ts`)
- `npx prisma db seed` — seed system item types, plus the demo user when `SEED_DEMO=true` (dev only) (`prisma/seed.mts`, idempotent)

There is no test runner configured yet.

## Stack and versions

Next.js 16.4 (App Router), React 19.3, TypeScript (strict), Tailwind CSS 4.3. These are newer than most training data — per AGENTS.md, check `node_modules/next/dist/docs/` (`01-app/`, `03-architecture/`) before using Next.js APIs rather than relying on memory.

