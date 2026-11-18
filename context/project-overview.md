# 🗃️ DevStash — Project Overview

> **One fast, searchable, AI-enhanced hub for all your developer knowledge & resources.**

---

## 📌 Table of Contents

1. [Problem](#-problem)
2. [Target Users](#-target-users)
3. [Features](#-features)
4. [Item Types](#-item-types)
5. [Data Model](#-data-model)
6. [Prisma Schema](#-prisma-schema)
7. [Architecture](#-architecture)
8. [Tech Stack](#-tech-stack)
9. [Routes](#-routes)
10. [Monetization](#-monetization)
11. [UI / UX](#-ui--ux)
12. [Development Rules](#-development-rules)
13. [Open Questions & Notes](#-open-questions--notes)
14. [Reference Links](#-reference-links)

---

## 🧩 Problem

Developers keep their essentials scattered across many tools:

| What                | Where it usually lives      |
| ------------------- | --------------------------- |
| Code snippets       | VS Code, Notion             |
| AI prompts          | Chat histories              |
| Context files       | Buried in projects          |
| Useful links        | Browser bookmarks           |
| Docs                | Random folders              |
| Commands            | `.txt` files                |
| Project templates   | GitHub Gists                |
| Terminal commands   | Bash history                |

This leads to **context switching**, **lost knowledge**, and **inconsistent workflows**.

**DevStash** solves this with a single, fast, searchable, AI-enhanced hub.

---

## 👥 Target Users

| Persona                         | Needs                                                  |
| ------------------------------- | ------------------------------------------------------ |
| 🧑‍💻 **Everyday Developer**        | Fast way to grab snippets, prompts, commands, links    |
| 🤖 **AI-first Developer**         | Saves prompts, contexts, workflows, system messages    |
| 🎓 **Content Creator / Educator** | Stores code blocks, explanations, course notes         |
| 🏗️ **Full-stack Builder**         | Collects patterns, boilerplates, API examples          |

---

## ✨ Features

### A. Items & Item Types

- Every item has a **type**.
- Ships with **system types** (immutable). **Custom types** come later (Pro).
- Each type has a **content type**: `TEXT`, `URL`, or `FILE`.
- Type routes follow the pattern `/items/[type]` → e.g. `/items/snippets`.
- Items open and are created in a **quick-access drawer**.

### B. Collections

- User-created groups that can hold items of **any type**.
- **Many-to-many**: an item can belong to multiple collections
  (e.g. a React snippet in both *React Patterns* and *Interview Prep*).

Examples:

| Collection       | Typical contents  |
| ---------------- | ----------------- |
| React Patterns   | snippets, notes   |
| Context Files    | files             |
| Python Snippets  | snippets          |

### C. Search

Powerful search across **content**, **tags**, **titles**, and **types**.

### D. Authentication

- Email / password
- GitHub OAuth

### E. Core Features

- ⭐ Favorite collections and items
- 📌 Pin items to top
- 🕒 Recently used
- 📥 Import code from a file
- 📝 Markdown editor for text types
- 📤 File upload for file types (file / image)
- 💾 Export data (JSON / ZIP)
- 🌙 Dark mode by default
- ➕ Add / remove items to/from multiple collections
- 🔗 View which collections an item belongs to

### F. AI Features (Pro)

- 🏷️ AI auto-tag suggestions
- 📄 AI summaries
- 💡 AI "Explain this code"
- ⚡ Prompt optimizer

---

## 🎨 Item Types

All icons are from [Lucide](https://lucide.dev/icons/) (bundled with shadcn/ui).

| Type      | Icon                                             | Color                                                     | Content Type | Plan    | Route             |
| --------- | ------------------------------------------------ | --------------------------------------------------------- | ------------ | ------- | ----------------- |
| Snippet   | [`Code`](https://lucide.dev/icons/code)           | ![#3b82f6](https://placehold.co/12x12/3b82f6/3b82f6.png) `#3b82f6` blue    | TEXT | Free | `/items/snippets` |
| Prompt    | [`Sparkles`](https://lucide.dev/icons/sparkles)   | ![#8b5cf6](https://placehold.co/12x12/8b5cf6/8b5cf6.png) `#8b5cf6` purple  | TEXT | Free | `/items/prompts`  |
| Command   | [`Terminal`](https://lucide.dev/icons/terminal)   | ![#f97316](https://placehold.co/12x12/f97316/f97316.png) `#f97316` orange  | TEXT | Free | `/items/commands` |
| Note      | [`StickyNote`](https://lucide.dev/icons/sticky-note) | ![#fde047](https://placehold.co/12x12/fde047/fde047.png) `#fde047` yellow | TEXT | Free | `/items/notes`    |
| Link      | [`Link`](https://lucide.dev/icons/link)           | ![#10b981](https://placehold.co/12x12/10b981/10b981.png) `#10b981` emerald | URL  | Free | `/items/links`    |
| File      | [`File`](https://lucide.dev/icons/file)           | ![#6b7280](https://placehold.co/12x12/6b7280/6b7280.png) `#6b7280` gray    | FILE | Pro  | `/items/files`    |
| Image     | [`Image`](https://lucide.dev/icons/image)         | ![#ec4899](https://placehold.co/12x12/ec4899/ec4899.png) `#ec4899` pink    | FILE | Pro  | `/items/images`   |

```ts
// src/lib/constants/item-types.ts
export const SYSTEM_ITEM_TYPES = [
  { name: "snippet", icon: "Code",       color: "#3b82f6", contentType: "TEXT", proOnly: false },
  { name: "prompt",  icon: "Sparkles",   color: "#8b5cf6", contentType: "TEXT", proOnly: false },
  { name: "command", icon: "Terminal",   color: "#f97316", contentType: "TEXT", proOnly: false },
  { name: "note",    icon: "StickyNote", color: "#fde047", contentType: "TEXT", proOnly: false },
  { name: "link",    icon: "Link",       color: "#10b981", contentType: "URL",  proOnly: false },
  { name: "file",    icon: "File",       color: "#6b7280", contentType: "FILE", proOnly: true  },
  { name: "image",   icon: "Image",      color: "#ec4899", contentType: "FILE", proOnly: true  },
] as const;
```

---

## 🗂️ Data Model

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ITEM : owns
    USER ||--o{ COLLECTION : owns
    USER ||--o{ ITEM_TYPE : "creates (custom)"
    USER ||--o{ TAG : owns
    USER ||--o{ ACCOUNT : "auth providers"
    USER ||--o{ SESSION : has

    ITEM_TYPE ||--o{ ITEM : categorizes
    ITEM_TYPE ||--o{ COLLECTION : "default type"

    ITEM ||--o{ ITEM_COLLECTION : "in"
    COLLECTION ||--o{ ITEM_COLLECTION : "contains"

    ITEM ||--o{ ITEM_TAG : "tagged"
    TAG ||--o{ ITEM_TAG : "applied to"

    USER {
        string id PK
        string email
        string name
        boolean isPro
        string stripeCustomerId
        string stripeSubscriptionId
    }
    ITEM {
        string id PK
        string title
        enum contentType
        text content
        string fileUrl
        string fileName
        int fileSize
        string url
        string description
        string language
        boolean isFavorite
        boolean isPinned
        datetime lastUsedAt
    }
    ITEM_TYPE {
        string id PK
        string name
        string icon
        string color
        boolean isSystem
        string userId FK "null for system"
    }
    COLLECTION {
        string id PK
        string name
        string description
        boolean isFavorite
        string defaultTypeId FK
    }
    ITEM_COLLECTION {
        string itemId PK,FK
        string collectionId PK,FK
        datetime addedAt
    }
    TAG {
        string id PK
        string name
        string userId FK
    }
    ITEM_TAG {
        string itemId PK,FK
        string tagId PK,FK
    }
```

### Key Decisions

- **System types** have `userId = null` and `isSystem = true`; they're seeded via a seed script, never edited by users.
- **Item ↔ Collection** is many-to-many via an explicit `ItemCollection` join table (to track `addedAt`).
- **Item ↔ Tag** is many-to-many via an explicit `ItemTag` join table. Tags are **scoped per user** (`@@unique([userId, name])`).
- `lastUsedAt` added to `Item` to power the **Recently Used** feature.
- `contentType` is an enum (`TEXT | URL | FILE`) instead of free text.

---

## 🧬 Prisma Schema

> Draft targeting **Prisma 7**. In Prisma 7 the connection URL lives in `prisma.config.ts` and the client is generated into your source tree with the new `prisma-client` generator. Neon is used via its driver adapter. Double-check against the latest docs before implementing.

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

// ─────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────

enum ContentType {
  TEXT
  URL
  FILE
}

// ─────────────────────────────────────────────
// Auth (NextAuth / Auth.js v5 + Prisma adapter)
// ─────────────────────────────────────────────

model User {
  id                   String    @id @default(cuid())
  name                 String?
  email                String    @unique
  emailVerified        DateTime?
  image                String?
  password             String?   // hashed; null for OAuth-only users

  // Billing
  isPro                Boolean   @default(false)
  stripeCustomerId     String?   @unique
  stripeSubscriptionId String?   @unique

  accounts    Account[]
  sessions    Session[]
  items       Item[]
  itemTypes   ItemType[]
  collections Collection[]
  tags        Tag[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ─────────────────────────────────────────────
// Core domain
// ─────────────────────────────────────────────

model ItemType {
  id          String      @id @default(cuid())
  name        String
  icon        String      // Lucide icon name
  color       String      // hex
  contentType ContentType
  isSystem    Boolean     @default(false)

  userId String? // null for system types
  user   User?   @relation(fields: [userId], references: [id], onDelete: Cascade)

  items              Item[]
  defaultCollections Collection[]

  @@unique([userId, name])
}

model Item {
  id          String      @id @default(cuid())
  title       String
  description String?
  contentType ContentType

  // TEXT
  content  String? @db.Text
  language String? // for code syntax highlighting

  // FILE (Cloudflare R2)
  fileUrl  String?
  fileName String?
  fileSize Int?    // bytes

  // URL
  url String?

  isFavorite Boolean   @default(false)
  isPinned   Boolean   @default(false)
  lastUsedAt DateTime?

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  itemTypeId String
  itemType   ItemType @relation(fields: [itemTypeId], references: [id])

  collections ItemCollection[]
  tags        ItemTag[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
  @@index([userId, itemTypeId])
  @@index([userId, isPinned])
  @@index([userId, lastUsedAt])
}

model Collection {
  id          String  @id @default(cuid())
  name        String
  description String?
  isFavorite  Boolean @default(false)

  defaultTypeId String?
  defaultType   ItemType? @relation(fields: [defaultTypeId], references: [id])

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  items ItemCollection[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
}

model ItemCollection {
  itemId       String
  collectionId String
  addedAt      DateTime @default(now())

  item       Item       @relation(fields: [itemId], references: [id], onDelete: Cascade)
  collection Collection @relation(fields: [collectionId], references: [id], onDelete: Cascade)

  @@id([itemId, collectionId])
  @@index([collectionId])
}

model Tag {
  id   String @id @default(cuid())
  name String

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  items ItemTag[]

  @@unique([userId, name])
}

model ItemTag {
  itemId String
  tagId  String

  item Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([itemId, tagId])
  @@index([tagId])
}
```

```ts
// prisma.config.ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.mts",
  },
  datasource: {
    // CLI uses the direct (non-pooled) connection; the app uses pooled DATABASE_URL.
    url: process.env.DIRECT_URL,
  },
});
```

---

## 🏛️ Architecture

```mermaid
flowchart LR
    subgraph Client["🖥️ Browser"]
        UI["Next.js 16 / React 19<br/>Tailwind v4 + shadcn/ui"]
    end

    subgraph Server["⚙️ Next.js Server"]
        RSC["Server Components<br/>(SSR pages)"]
        SA["Server Actions /<br/>API Routes"]
        AUTH["Auth.js v5"]
    end

    subgraph Data["🗄️ Data & Services"]
        DB[("Neon<br/>PostgreSQL")]
        R2[("Cloudflare R2<br/>File Storage")]
        REDIS[("Redis<br/>(optional cache)")]
    end

    subgraph External["🌐 External"]
        GH["GitHub OAuth"]
        OAI["OpenAI<br/>gpt-5-nano"]
        STRIPE["Stripe"]
    end

    UI --> RSC
    UI --> SA
    RSC -->|Prisma| DB
    SA -->|Prisma| DB
    SA -->|Upload / stream files| R2
    SA -.-> REDIS
    SA --> OAI
    SA --> STRIPE
    STRIPE -->|Webhooks| SA
    AUTH --> GH
    AUTH -->|Prisma Adapter| DB
```

### File Upload Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as Next.js API
    participant R2 as Cloudflare R2
    participant DB as Neon (Prisma)

    U->>A: POST /api/upload (file)
    A->>A: Check auth + extension, MIME type, size limits
    A->>R2: Store object (users/{userId}/{uuid}{ext})
    A-->>U: { key, fileName, fileSize }
    U->>A: createItem (fileKey + fields)
    A->>A: Check key ownership
    A->>R2: Re-read name, size, type
    A->>DB: Create Item (fileUrl = key, fileName, fileSize)
    A-->>U: Item created ✅
```

Downloads go through `GET /api/items/[id]/download`, which checks ownership and streams the object from R2 (no public bucket URLs).

---

## 🛠️ Tech Stack

| Layer          | Technology                                         | Notes                                                    |
| -------------- | -------------------------------------------------- | -------------------------------------------------------- |
| Framework      | **Next.js 16** + **React 19**                      | App Router, SSR pages with dynamic client components     |
| Language       | **TypeScript**                                     | Strict mode                                              |
| Backend        | Next.js **API Routes / Server Actions**            | Items CRUD, file uploads, AI calls — single repo         |
| Database       | **Neon** (serverless PostgreSQL)                   | Separate dev & prod branches                             |
| ORM            | **Prisma 7**                                       | Migrations only — see rules below                        |
| Auth           | **Auth.js (NextAuth v5)**                          | Credentials (email/password) + GitHub OAuth              |
| File Storage   | **Cloudflare R2**                                  | S3-compatible; uploads and downloads via API routes      |
| Caching        | **Redis** *(maybe)*                                | e.g. Upstash, for search/rate limits                     |
| AI             | **OpenAI `gpt-5-nano`**                            | Tagging, summaries, explain code, prompt optimizer       |
| Payments       | **Stripe**                                         | Subscriptions + webhooks                                 |
| Styling        | **Tailwind CSS v4** + **shadcn/ui**                | Lucide icons                                             |

---

## 🧭 Routes

| Route                      | Description                                      |
| -------------------------- | ------------------------------------------------ |
| `/`                        | Marketing / landing page                         |
| `/sign-in`, `/register`    | Authentication                                   |
| `/verify-email`            | Invalid/expired verification link + resend       |
| `/forgot-password`         | Request a password reset link                    |
| `/reset-password?token=`   | Set a new password from an emailed link          |
| `/profile`                 | Account info, usage stats, change password, delete account |
| `/dashboard`               | Collections grid + recent / pinned items         |
| `/items/[type]`            | All items of a type (e.g. `/items/snippets`)     |
| `/collections`             | All collections                                  |
| `/collections/[id]`        | Single collection with its items                 |
| `/favorites`               | Favorite items & collections                     |
| `/search?q=`               | Search results                                   |
| `/settings`                | Theme, export, billing                           |
| `/api/auth/[...nextauth]`  | Auth.js handlers                                 |
| `/api/auth/register`       | Email/password registration                      |
| `/api/auth/verify-email`   | Consume an email verification link               |
| `/api/upload`              | Upload a file/image to R2 (returns its key)      |
| `/api/items/[id]`          | Full item detail for the drawer                  |
| `/api/items/[id]/download` | Stream an item's file from R2 (`?inline=1` for image previews) |
| `/api/ai/*`                | AI endpoints (tags, summary, explain, optimize)  |
| `/api/webhooks/stripe`     | Stripe webhook handler                           |

> Items themselves open in a **drawer** over the current page rather than a dedicated route (optionally deep-linkable via `?item=<id>`).

---

## 💰 Monetization

Freemium model.

| Feature                          | 🆓 Free              | 💎 Pro ($8/mo or $72/yr) |
| -------------------------------- | -------------------- | ------------------------ |
| Items                            | 50 total             | Unlimited                |
| Collections                      | 3                    | Unlimited                |
| System types                     | All except file/image | All                     |
| File & image uploads             | ❌                   | ✅                       |
| Custom types                     | ❌                   | ✅ *(coming later)*      |
| Search                           | Basic                | Basic                    |
| AI auto-tagging                  | ❌                   | ✅                       |
| AI summaries                     | ❌                   | ✅                       |
| AI code explanation              | ❌                   | ✅                       |
| AI prompt optimizer              | ❌                   | ✅                       |
| Export data (JSON / ZIP)         | ❌                   | ✅                       |
| Priority support                 | ❌                   | ✅                       |

> 💡 Yearly plan = **25% discount** ($72 vs $96).

> 🧪 **Demo billing (no Stripe yet):** limits are always enforced on the server; there is no global off switch. Users switch plans themselves in **Settings → Billing** (`setDemoPlan` in `src/actions/billing.ts`), which flips `User.isPro`. No payments, checkout or webhooks. The existing `stripeCustomerId` / `stripeSubscriptionId` columns are unused until real billing.
>
> - Limits: `MAX_ITEMS` / `MAX_COLLECTIONS` in `src/lib/constants/plan.ts`; checks in `src/lib/usage.ts` (`getUserUsage`, `canCreateItem`, `canCreateCollection`). Pro bypasses them.
> - Enforced in `createItem` (file/image require Pro, then the item limit), `createCollection` and `POST /api/upload` (403 for Free). The plan is read from the database there, not trusted from the session.
> - The session carries `isPro` (re-read in the `jwt` callback); the UI uses it only to show locks and limit notices.

---

## 🖌️ UI / UX

### General

- Modern, minimal, developer-focused
- **Dark mode by default**, light mode optional
- Clean typography, generous whitespace
- Subtle borders and shadows
- Syntax highlighting for code blocks
- Inspiration: [Notion](https://www.notion.so), [Linear](https://linear.app), [Raycast](https://www.raycast.com)

### Screenshots

Refer to the screenshots below as a base for the dashboard UI. It does not have to be exact. Use it as a reference:
- @context/screenshots/dashboard-ui-main.png
- @context/screenshots/dashboard-ui-drawer.png


### Layout

```
┌──────────────────────────────────────────────────────────────┐
│  🔍 Search…                                      ＋ New  👤   │
├───────────────┬──────────────────────────────────────────────┤
│ ☰ DevStash    │  Collections                                 │
│               │  ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│ TYPES         │  │ React    │ │ Python   │ │ Context  │      │
│ </> Snippets  │  │ Patterns │ │ Snippets │ │ Files    │      │
│ ✨ Prompts    │  │ (blue bg)│ │ (blue bg)│ │ (gray bg)│      │
│ >_ Commands   │  └──────────┘ └──────────┘ └──────────┘      │
│ 🗒 Notes      │                                              │
│ 🔗 Links      │  Pinned / Recent Items                       │
│ 📄 Files  PRO │  ┃ useDebounce hook         snippet  ★       │
│ 🖼 Images PRO │  ┃ Refactor prompt          prompt           │
│               │  ┃ docker compose up -d     command          │
│ COLLECTIONS   │                                              │
│ • React…      │                    ┌─────────────────────────┤
│ • Python…     │                    │  Item Drawer ▸          │
│ • Context…    │                    │  Title / Content / Tags │
└───────────────┴────────────────────┴─────────────────────────┘
```

- **Sidebar** (collapsible): item types with links, latest collections. Becomes a **drawer on mobile**.
- **Main**: grid of collection cards, **background color** based on the item type they contain most of.
- **Items**: shown in cards with a **border color** matching their type.
- **Item detail**: opens in a quick-access **drawer** (shadcn `Sheet`).

### Responsive

- Desktop-first, but fully usable on mobile.

### Micro-interactions

- Smooth transitions
- Hover states on cards
- Toast notifications for actions (shadcn `Sonner`)
- Loading skeletons (shadcn `Skeleton`)

---

## 📏 Development Rules

> 🚫 **NEVER use `prisma db push` or modify the database structure directly.**
>
> All schema changes go through migrations:
>
> ```bash
> # Development — create & apply a migration
> npx prisma migrate dev --name <descriptive_name>
>
> # Production — apply pending migrations
> npx prisma migrate deploy
> ```

- Seed system item types via `prisma/seed.mts` (idempotent upserts).
- Always fetch the **latest Prisma 7 docs** before implementing DB code — APIs changed significantly from v6.
- Enforce ownership (`userId`) on every query — never trust client-supplied IDs alone.

---

## ❓ Open Questions & Notes

Cleanups and gaps found while reviewing the original notes:

| # | Item | Suggestion |
| - | ---- | ---------- |
| 1 | `Tag` had no user or item relation | Added `userId` (tags per user) and an `ItemTag` join table |
| 2 | `contentType` was `text \| file`, but links are URLs | Changed to enum `TEXT \| URL \| FILE`; also stored on `ItemType` |
| 3 | "Recently used" had no backing field | Added `Item.lastUsedAt` |
| 4 | Auth.js needs extra tables | Added `Account`, `Session`, `VerificationToken`; `password` on `User` for credentials |
| 5 | Search strategy undefined | Start with Postgres `ILIKE`/full-text search; consider `tsvector` + GIN index later |
| 6 | File size / type limits not defined | ✅ Resolved: images 5 MB (png, jpg, jpeg, gif, webp, svg), files 10 MB (pdf, txt, md, json, yaml, yml, xml, csv, toml, ini); see `src/lib/file-uploads.ts` |
| 7 | Free limits on Pro downgrade | ✅ Resolved: everything over the limit is kept and stays fully usable (view, edit, delete, download); Free users just can't create new items/collections or upload files until they're back under the limit or on Pro |
| 8 | AI usage limits | Consider per-user rate limits even for Pro (cost control) |
| 9 | Credentials + JWT vs DB sessions | Auth.js Credentials provider requires JWT session strategy |
| 10 | Export formats | Spec says "different formats" — confirm JSON + ZIP (with files) for v1 |

---

## 🔗 Reference Links

| Tool              | Docs |
| ----------------- | ---- |
| Next.js           | https://nextjs.org/docs |
| React             | https://react.dev |
| Prisma            | https://www.prisma.io/docs |
| Prisma + Neon     | https://www.prisma.io/docs/orm/overview/databases/neon |
| Neon              | https://neon.tech/docs |
| Auth.js (NextAuth v5) | https://authjs.dev |
| Auth.js Prisma Adapter | https://authjs.dev/getting-started/adapters/prisma |
| Cloudflare R2     | https://developers.cloudflare.com/r2/ |
| OpenAI API        | https://platform.openai.com/docs |
| Stripe Billing    | https://docs.stripe.com/billing/subscriptions/overview |
| Tailwind CSS v4   | https://tailwindcss.com/docs |
| shadcn/ui         | https://ui.shadcn.com |
| Lucide Icons      | https://lucide.dev/icons/ |
| Upstash Redis     | https://upstash.com/docs/redis |
