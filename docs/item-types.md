# Item Types

Reference for DevStash's 7 system item types: what each one is for, which `Item` fields it uses, and how the UI shows it.

**Sources:** `src/lib/constants/item-types.ts`, `prisma/schema.prisma`, `prisma/seed.mts`, `prisma/seed-data.mts`, `src/lib/item-type-styles.ts`, `src/lib/db/items.ts`, `src/components/dashboard/*`, `context/project-overview.md`.
_Researched 2026-11-16._

---

## At a glance

| Type    | Icon (Lucide) | Color     | Content type | Plan | Route             | Seeded demo items |
| ------- | ------------- | --------- | ------------ | ---- | ----------------- | ----------------- |
| snippet | `Code`        | `#3b82f6` blue    | `TEXT` | Free | `/items/snippets` | 4 |
| prompt  | `Sparkles`    | `#8b5cf6` purple  | `TEXT` | Free | `/items/prompts`  | 3 |
| command | `Terminal`    | `#f97316` orange  | `TEXT` | Free | `/items/commands` | 5 |
| note    | `StickyNote`  | `#fde047` yellow  | `TEXT` | Free | `/items/notes`    | 0 |
| link    | `Link`        | `#10b981` emerald | `URL`  | Free | `/items/links`    | 6 |
| file    | `File`        | `#6b7280` gray    | `FILE` | Pro  | `/items/files`    | 0 |
| image   | `Image`       | `#ec4899` pink    | `FILE` | Pro  | `/items/images`   | 0 |

- **Source of truth:** `SYSTEM_ITEM_TYPES` in `src/lib/constants/item-types.ts`. Its order is the canonical display order (sidebar, profile stats).
- **Seeding:** `prisma/seed.mts` upserts each type with the stable id `system_<name>` (e.g. `system_snippet`), `isSystem: true` and `userId: null`. It upserts by id because Postgres treats `NULL`s as distinct in `@@unique([userId, name])`.
- **Routes:** slugs come from `itemTypeSlug(name)` (`name + "s"`), labels from `itemTypeLabel(name)` (e.g. "Snippets"). The sidebar links to `/items/<slug>`, but the `/items/[type]` page **is not built yet**.
- **`proOnly`** exists only in the constant. It isn't a database column. `getSidebarItemTypes()` reads it to show the PRO badge. Nothing enforces it yet: `src/lib/plan.ts` / `ENFORCE_PLAN_LIMITS` from the spec don't exist.

---

## Per-type details

### Snippet: `Code` · `#3b82f6`
- **Purpose:** reusable code such as hooks, utilities, patterns and boilerplate.
- **Content type:** `TEXT`
- **Key fields:** `content` (the code), `language` (syntax highlighting, e.g. `typescript`, `dockerfile`), `title`, `description`.
- **Seed examples:** `useDebounce` hook and other React patterns (typescript), a multi-stage Dockerfile (dockerfile).

### Prompt: `Sparkles` · `#8b5cf6`
- **Purpose:** AI prompts, system messages, context and workflow instructions.
- **Content type:** `TEXT`
- **Key fields:** `content` (prompt text, often Markdown). `language` is normally unset.
- **Seed examples:** code review, refactoring and documentation prompts in the "AI Workflows" collection.
- **Planned:** the AI "prompt optimizer" (Pro) targets this type.

### Command: `Terminal` · `#f97316`
- **Purpose:** terminal and CLI commands such as git, docker, npm and shell one-liners.
- **Content type:** `TEXT`
- **Key fields:** `content` (the command), `language` (seeded as `bash`).
- **Seed examples:** "DevOps" and "Terminal Commands" collections.

### Note: `StickyNote` · `#fde047`
- **Purpose:** free-form Markdown notes, explanations and course notes.
- **Content type:** `TEXT`
- **Key fields:** `content` (Markdown). `language` is unused.
- **Seed examples:** none. No demo data uses this type.
- **Display caveat:** yellow (`#fde047`) is very light, so the icon and border have low contrast on light backgrounds. The dark theme is the default, so this isn't a problem yet.

### Link: `Link` · `#10b981`
- **Purpose:** bookmarks for docs, tools and references.
- **Content type:** `URL`
- **Key fields:** `url` (required in practice), `title`, `description`. `content`, `language` and the file fields are unused.
- **Seed examples:** Docker docs, GitHub Actions docs, Tailwind, shadcn/ui, Material 3, Lucide.

### File: `File` · `#6b7280` (Pro)
- **Purpose:** uploaded documents and context files.
- **Content type:** `FILE`
- **Key fields:** `fileUrl` (Cloudflare R2 object URL), `fileName`, `fileSize` (bytes).
- **Status:** upload isn't implemented yet (no `/api/upload`, no R2 client). Size and MIME limits are still undecided (overview open question #6).
- **Note:** `File` is also the icon in `DEFAULT_ITEM_TYPE_STYLE`, so unknown types fall back to a File icon in muted colors.

### Image: `Image` · `#ec4899` (Pro)
- **Purpose:** screenshots, diagrams and design references.
- **Content type:** `FILE`
- **Key fields:** same as File: `fileUrl`, `fileName`, `fileSize`.
- **Status:** same as File. The planned image limit is about 5 MB, versus about 10 MB for files.

---

## Classification by content type

`ContentType` is a Prisma enum (`TEXT | URL | FILE`). It is stored on **both** `ItemType` and `Item`. The seed copies the type's value onto each item (`contentTypeOf(type)`), so an item's storage shape can be read without a join.

| Content type | Types                              | Fields used                              | Storage           |
| ------------ | ---------------------------------- | ---------------------------------------- | ----------------- |
| `TEXT`       | snippet, prompt, command, note     | `content` (`@db.Text`), `language`       | Postgres          |
| `URL`        | link                               | `url`                                    | Postgres          |
| `FILE`       | file, image                        | `fileUrl`, `fileName`, `fileSize`        | Cloudflare R2 plus metadata in Postgres |

All content columns are nullable. The schema doesn't enforce which fields a content type needs, so that check belongs in the (future) Zod validation for item create/update.

`language` matters mostly for snippets and commands. Prompts and notes leave it null.

---

## Shared properties

Every item has these fields, whatever its type (`model Item`):

| Field          | Purpose |
| -------------- | ------- |
| `id`, `title`, `description?` | Identity and summary. `description` is hidden in cards when empty |
| `contentType`  | Copied from the item type |
| `itemTypeId`   | FK to `ItemType`, `onDelete: Restrict` (a type can't be deleted while items use it) |
| `userId`       | Owner, cascade delete |
| `isFavorite`, `isPinned` | Shown as star and pin markers. Powers Favorites and Pinned |
| `lastUsedAt?`  | Powers "Recently used" (null sorts last) |
| `tags`         | Per-user tags via `ItemTag` |
| `collections`  | Many-to-many via `ItemCollection` (`addedAt`) |
| `createdAt`, `updatedAt` | Timestamps. Cards show `createdAt` |

Every item type has `id`, `name`, `icon` (Lucide name as a string), `color` (hex), `contentType`, `isSystem`, and `userId` (null for system types). Custom per-user types (Pro, later) share the same model, with `isSystem: false` and a `userId`.

---

## Display differences

All per-type styling comes from `getItemTypeStyle(icon)` in `src/lib/item-type-styles.ts`. It is **keyed by the icon name**, not the type name, and returns:

| Key           | Example (snippet)          | Used in |
| ------------- | -------------------------- | ------- |
| `icon`        | `Code` component           | Everywhere |
| `textClass`   | `text-[#3b82f6]`           | Icon color in sidebar, cards, collection cards |
| `borderClass` | `border-l-[#3b82f6]`       | 3px left border on `ItemCard` and `CollectionCard` |
| `bgClass`     | `bg-[#3b82f6]/10`          | Tinted icon tile on `ItemCard` |
| `dotClass`    | `bg-[#3b82f6]`             | Colored dot for recent collections in the sidebar |

The class strings are written out in full so Tailwind can detect them. The hex `color` column in the DB isn't read for styling, so a new color means editing both the constant and the style map.

Where types appear today:
- **Sidebar** (`SidebarTypes`): icon, plural label, per-user count, and an outline `PRO` badge on file and image (hidden when the sidebar is collapsed to icons).
- **Item cards** (`ItemCard`): left border, tinted icon tile, title with pin/star, description, tags, date. **The layout is the same for every type.** Cards don't show `content`, `url` or file data yet.
- **Collection cards** (`CollectionCard`): the most-used type sets the left border. Icons for every type in the collection are listed.
- **Profile stats**: counts for all 7 types in canonical order.

Per-type rendering (syntax-highlighted code for snippets and commands, Markdown for prompts and notes, clickable URL for links, previews or downloads for files and images) is planned for the item drawer and `/items/[type]` pages. None of it is implemented yet.

---

## Gaps and inconsistencies found

1. **Type colors are hardcoded twice:** in `SYSTEM_ITEM_TYPES` (seeded to the DB) and in `ITEM_TYPE_STYLES`. This was already deferred as "type colors as `@theme` tokens".
2. **Styles are keyed by icon name.** Two custom types with the same icon would get the same color whatever `color` is stored.
3. **`proOnly` isn't in the database.** Custom Pro types would need a column or a rule.
4. **No schema-level check** that fields match the content type (e.g. a `URL` item without `url`).
5. **The demo seed has no note, file or image items**, so those types always show 0 in the demo.
6. **The research prompt's source paths are stale:** `src/lib/constants.tsx` is now `src/lib/constants/item-types.ts`, and `prisma/seed.ts` is now `prisma/seed.mts` (+ `seed-data.mts`).
