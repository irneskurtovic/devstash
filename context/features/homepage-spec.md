# Homepage

## Overview

Replace the placeholder `src/app/page.tsx` with the real marketing homepage, ported from the static prototype in `prototypes/homepage/` (`index.html`, `styles.css`, `script.js`). Same sections, copy, layout and animations, rebuilt with Tailwind CSS v4 + shadcn/ui and split into server and client components. The prototype stays as-is for reference.

## Requirements

- Public route `/` (outside the `(app)` and `(auth)` groups, not in the proxy matcher), dark theme like the rest of the app
- Same sections and copy as the prototype: fixed nav, hero text, "chaos to order" visual, features, AI (Pro), pricing, CTA, footer
- Metadata: title "DevStash · Your developer knowledge hub" and the prototype's description
- Server components by default; `'use client'` only for the interactive pieces listed below
- Tailwind classes only (no CSS modules, no inline styles, no new `tailwind.config`); shadcn `Button` (via `buttonVariants` on `Link`s), `Card`, `Badge` where they fit
- Keyframes (arrow pulse, fade-in, tag pop) defined in `globals.css` (`@theme` `--animate-*` / `@keyframes`), not per component
- Respect `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:` and a check in the chaos animation)
- Responsive like the prototype: hero visual stacks vertically below `md` with the arrow rotated to point down, single-column grids on mobile

## Components

All in `src/components/home/`, composed by `src/app/page.tsx`.

**Server components**

- `HomeHero` — eyebrow, gradient headline, lead, CTAs, and the visual (`ChaosPanel`, arrow, `DashboardPreview`)
- `DashboardPreview` — mini sidebar (7 types) and 6 mini cards with colored top borders, decorative (`aria-hidden`)
- `FeaturesSection` / `FeatureCard` — 6 cards rendered from data
- `AiSection` — Pro badge, checklist, editor mockup (reuse the prototype's highlighted `useDebounce` code as static JSX)
- `PricingSection` — Free and Pro cards from data; Pro card highlighted with "Most Popular"
- `CtaSection`, `HomeFooter`
- `NavAuthActions` — calls `auth()` behind `<Suspense>` (fallback: the signed-out buttons). Signed out: "Sign In" + "Get Started"; signed in: "Go to Dashboard"
- Shared `Logo` (Lucide `Layers` mark + "DevStash", links to `/`), `SectionHeading` (eyebrow, title, lead), `Checklist` (Lucide `Check` items)

**Client components** (keep them small, pass static content as props/children)

- `HomeNav` — fixed nav that becomes more opaque after 24px of scroll; receives `NavAuthActions` as children
- `Reveal` — wrapper that fades its children in once via `IntersectionObserver` (threshold 0.15); visible immediately with reduced motion
- `ChaosPanel` — the 8 floating tool icons with the prototype's `requestAnimationFrame` physics (drift, wall bounce, rotation/scale pulse, cursor repulsion, `ResizeObserver`, paused off screen), moved into a hook (`useChaosAnimation`); update transforms through refs, not React state; clean up observers and the frame on unmount
- `AiTags` — the "AI Generated Tags" that pop in one by one when scrolled into view
- `ProPrice` — Monthly / Yearly toggle (accessible `aria-pressed` buttons) switching the Pro amount, period and note; the rest of the pricing card stays server-rendered

## Data and Colors

- Keep content DRY as typed arrays in `src/components/home/home-content.ts`: features, chaos tool icons (name, color, SVG paths from the prototype; Lucide has no brand icons), AI checklist, pricing plans (Free / Pro, monthly $8 and yearly $72 with notes), footer link columns
- Item type colors and icons come from `SYSTEM_ITEM_TYPES` / `ITEM_TYPE_STYLES` (`src/lib/item-type-styles.ts`), not the prototype's palette, so the homepage matches the app (e.g. prompt purple, command orange). Feature cards: snippet, prompt, link (search), command, file, note (collections)
- Pricing numbers and limits match the Monetization table in `project-overview.md`

## Links

| Element | Destination |
| ------- | ----------- |
| Logo (nav and footer) | `/` |
| Nav "Features" / "Pricing", hero "See how it works", footer Product links | `#features`, `#pricing`, `#ai` (smooth scroll; sections use `scroll-mt-*` so the fixed nav doesn't cover headings) |
| "Sign In", footer "Sign in" | `/sign-in` |
| "Get Started", "Start for free", Free "Get started", CTA, footer "Create account" | `/register` |
| Pro "Go Pro" | `/register` (no billing yet) |
| "Go to Dashboard" (signed in) | `/dashboard` |

- Use `next/link` for routes and plain `<a>` for in-page anchors
- Drop the prototype's Resources column (Docs, Changelog, Support): those pages don't exist

## Notes

- Footer year: avoid `new Date()` in a prerendered server component (Cache Components flags it); render it in a tiny client component or with `"use cache"`
- Only `NavAuthActions` reads the session, so the rest of the page can be prerendered
- No database, server actions or migrations. No component tests; unit test any pure helper added to `src/lib/`
- Verify in the browser: animations, nav opacity, reveals, pricing toggle, anchor scrolling, all links, signed-in vs signed-out nav, 375px layout and reduced motion
