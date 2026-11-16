# Item CRUD Architecture

A proposed design for create, read, update and delete for all 7 item types. It uses **one action file**, **one query module**, **one dynamic route** and **shared components that adapt by type**.

**Sources:** `context/project-overview.md`, `docs/item-types.md`, `prisma/schema.prisma`, `src/lib/constants/item-types.ts`, the existing `src/lib/db/*`, `src/actions/*` and `src/app/(app)/*`, and the Next.js 16 docs in `node_modules/next/dist/docs/01-app/` (dynamic routes, `generateStaticParams`, mutating data, revalidating, `refresh`).
_Researched 2026-11-16. This is a design. None of it is implemented yet._

---

## 1. Principles

1. **Type-specific logic lives in components and config, not in actions.** Actions and queries treat every item the same way. They only branch on `contentType` (`TEXT | URL | FILE`), and that branch is a single Zod schema, not per-type code.
2. **The server derives `contentType`.** It is always copied from the item's `ItemType` and never accepted from the client.
3. **Every query and mutation is scoped to the signed-in user** (`session.user.id`). Client-supplied ids are only used together with `userId` in the `where`.
4. **Reads go through `src/lib/db/items.ts`**, called directly from server components. **Writes go through `src/actions/items.ts`**, called from client components. This matches the existing split (`lib/db/*` + `actions/auth.ts`, `actions/profile.ts`).
5. Actions return the project's `{ success, data, error }` shape, and the UI shows errors as Sonner toasts.

---

## 2. File structure

```
src/
├── app/(app)/
│   └── items/
│       └── [type]/
│           ├── page.tsx            # /items/snippets … /items/images (server)
│           └── loading.tsx         # optional skeleton grid
│
├── actions/
│   └── items.ts                    # "use server": createItem, updateItem, deleteItem,
│                                   #   toggleFavorite, togglePin, markItemUsed
│
├── lib/
│   ├── db/
│   │   └── items.ts                # + getItemsByType, getItemById, getItemTypeBySlug
│   │                               #   (existing: getPinnedItems, getRecentItems, …)
│   ├── constants/
│   │   └── item-types.ts           # + itemTypeFromSlug(slug) (inverse of itemTypeSlug)
│   └── validations/
│       └── items.ts                # Zod: itemBaseSchema + discriminated union by contentType
│
├── types/
│   └── item.ts                     # + ItemDetail (full row incl. content/url/file fields)
│
└── components/
    └── items/
        ├── ItemsPageHeader.tsx     # title, icon, count, "New <type>" button (server)
        ├── ItemGrid.tsx            # list of ItemCard + empty state (server)
        ├── ItemDrawer.tsx          # Sheet shell, opened by ?item=<id> / ?new=1 (client)
        ├── ItemDetailView.tsx      # read mode: header, meta, tags, collections (client)
        ├── ItemForm.tsx            # create + edit form, shared by all types (client)
        ├── ItemDeleteDialog.tsx    # AlertDialog → deleteItem (client)
        ├── ItemActions.tsx         # favorite / pin / copy / delete buttons (client)
        ├── content/                # ← type-specific rendering lives HERE
        │   ├── ItemContent.tsx     # switch on contentType → one of the below
        │   ├── TextContent.tsx     # code (snippet/command) or Markdown (prompt/note)
        │   ├── UrlContent.tsx      # link preview + open/copy
        │   └── FileContent.tsx     # file download / image preview (Pro)
        └── fields/                 # ← type-specific inputs live HERE
            ├── ItemContentFields.tsx  # switch on contentType → one of the below
            ├── TextFields.tsx      # content textarea/editor + language select
            ├── UrlField.tsx        # url input
            └── FileField.tsx       # upload (later: presigned R2 flow)
```

The existing `ItemCard` (`src/components/dashboard/ItemCard.tsx`) is reused as is. It's already type-agnostic (icon and color come from `getItemTypeStyle`). It could move to `components/items/` when this is built, but that's optional.

---

## 3. Routing: `/items/[type]`

### How the route resolves

```
/items/snippets  ──►  params.type = "snippets"
                      itemTypeFromSlug("snippets") → "snippet"   (from SYSTEM_ITEM_TYPES)
                      getItemTypeBySlug → ItemType row (id, icon, color, contentType)
                      getItemsByType(userId, typeId) → ItemSummary[]
```

- **Slug ↔ name:** `itemTypeSlug(name)` already exists (`"snippet" → "snippets"`). Add the inverse, `itemTypeFromSlug(slug)`, which looks the slug up in `SYSTEM_ITEM_TYPES` and returns `undefined` for unknown slugs. Plain string slicing (`slug.slice(0, -1)`) would also accept made-up slugs, so a lookup is safer.
- **Unknown slugs → 404.** The set of system types is fixed, so the page exports both:
  ```ts
  export function generateStaticParams() {
    return SYSTEM_ITEM_TYPES.map(({ name }) => ({ type: itemTypeSlug(name) }));
  }
  export const dynamicParams = false; // /items/foo → 404
  ```
  With `cacheComponents: true`, `generateStaticParams` must return at least one param, which this list always does. When custom types arrive (`/items/<custom>`), drop `dynamicParams = false` and call `notFound()` when the lookup misses.
- **Params are a Promise** in Next 16 (`const { type } = await params`). Type the page with `PageProps<'/items/[type]'>`.
- **User data stays dynamic.** As on the dashboard, the user-specific list is an async server component that calls `await connection()` and sits inside `<Suspense>` with a skeleton. The static shell (header with the type's icon and label) can then prerender per type.
- **Auth:** add `"/items/:path*"` to the matcher in `src/proxy.ts`. It currently covers only `/dashboard` and `/profile`. Queries must still check the session themselves; the proxy only redirects.
- **The layout is shared automatically.** `items/` lives inside the `(app)` route group, so it gets the sidebar and top bar from `src/app/(app)/layout.tsx`. The sidebar already links to `/items/<slug>`.

### The item drawer (no separate item route)

Following the project overview, items open in a **drawer over the current page**, deep-linkable with search params:

| URL                         | Drawer state |
| --------------------------- | ------------ |
| `/items/snippets`           | closed |
| `/items/snippets?item=abc`  | view/edit item `abc` |
| `/items/snippets?new=1`     | create form, type preset to snippet |

- The page reads `searchParams` (a Promise, so it's runtime data and must sit inside `<Suspense>`). When `item` is present, it fetches `getItemById(userId, id)` on the server and passes the `ItemDetail` to `ItemDrawer`.
- `ItemCard` becomes a `<Link href="?item=<id>" scroll={false}>`. Closing the drawer means `router.replace` to the URL without the param.
- The same drawer works on `/dashboard` (pinned/recent cards) and later on `/collections/[id]` and `/search`. It isn't tied to the `[type]` route.

---

## 4. Data layer: `src/lib/db/items.ts` (queries)

New functions sit next to the existing ones and reuse `itemSummarySelect`, `recencyOrder` and `toItemSummary`.

| Function | Returns | Notes |
| -------- | ------- | ----- |
| `getItemTypeBySlug(slug)` | `ItemTypeSummary & { contentType }` or `null` | System types only for now (`isSystem: true`). Wrap in React `cache()` because the page header and list both need it |
| `getItemsByType(userId, itemTypeId)` | `ItemSummary[]` | `orderBy: [{ isPinned: "desc" }, ...recencyOrder]`, so pinned items come first |
| `getItemById(userId, id)` | `ItemDetail \| null` | `findFirst({ where: { id, userId } })`. Includes `content`, `language`, `url`, file fields, tags, and collections (id + name) |

`ItemDetail` (in `src/types/item.ts`) extends `ItemSummary` with `contentType`, `content`, `language`, `url`, `fileUrl`, `fileName`, `fileSize`, `updatedAt` and `collections: { id; name }[]`.

**Ownership:** the existing dashboard queries still use the demo `userScope` (`src/lib/db/current-user.ts`), while `/profile` uses `session.user.id`. New item queries should take `userId` from the session, like profile does. Moving the dashboard and sidebar over is a separate task. Note that until then, an item created by a real user won't show on the dashboard.

---

## 5. Mutations: `src/actions/items.ts`

One `"use server"` file. Every action follows the same shape (as in `actions/profile.ts`):

```
auth()  →  Zod parse  →  ownership-scoped Prisma write  →  refresh()  →  { success, data, error }
```

| Action | Input | Behavior |
| ------ | ----- | -------- |
| `createItem(formData)` | `itemTypeId`, base fields, content fields | Loads the `ItemType` (system, or owned by the user). Sets `contentType` from it. Parses the content fields with the matching schema. Creates the item and connect-or-creates tags. Returns `{ id }` |
| `updateItem(id, formData)` | same, minus type | Checks ownership with `findFirst({ id, userId })`, then calls `update` with nested tag writes (`updateMany` can't do nested writes), all in one transaction. **The type can't be changed** (it would change `contentType` and invalidate stored fields). Replaces the tag set |
| `deleteItem(id)` | id | `deleteMany({ where: { id, userId } })`. Count 0 → "Item not found". Join rows cascade. For FILE items, also delete the R2 object (later) |
| `toggleFavorite(id)` / `togglePin(id)` | id | Flips the boolean, scoped to `{ id, userId }` |
| `markItemUsed(id)` | id | Sets `lastUsedAt = now()`. Called when an item is opened or copied, to power "Recently used" |

**Validation (`src/lib/validations/items.ts`):**

```ts
const itemBase = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(500).optional(),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(50)).max(20),
});

// Picked by the *server-side* contentType of the item type, never by client input.
export const contentSchemas = {
  TEXT: z.object({ content: z.string().min(1), language: z.string().max(50).optional() }),
  URL:  z.object({ url: z.url() }),
  FILE: z.object({ fileUrl: z.url(), fileName: z.string(), fileSize: z.number().int().positive() }),
} as const;
```

Fields that don't belong to the content type are written as `null`. This also covers the gap noted in `docs/item-types.md`, where the schema doesn't check that fields match the content type.

**Refreshing the UI after a mutation:** the item data isn't cached with `"use cache"`. Pages call `connection()` and render dynamically, so there are no tags to invalidate. Call `refresh()` from `next/cache` (Server Actions only) to re-render the current route in the same round trip. That updates the list, the sidebar counts and the drawer together. If item reads later move to `"use cache"` + `cacheTag("items:<userId>")`, switch to `updateTag(...)` for read-your-own-writes.

**Plan limits:** `createItem` is the single place to call `canUseProFeature` (FILE types) and to check the 50-item free limit. Both depend on `src/lib/plan.ts`, which doesn't exist yet and is a no-op while `ENFORCE_PLAN_LIMITS` is off.

**Not in this file:** the file upload itself. Per the overview and coding standards, presigned R2 URLs come from `POST /api/upload` (a route handler, because it needs progress tracking). `createItem` only receives the resulting `fileUrl`/`fileName`/`fileSize`.

---

## 6. Where type-specific logic lives

Branching happens in **two dispatcher components**, both keyed by `contentType`. Finer, per-type tweaks come from a small config map, not from new components.

| Concern | Location | Varies by |
| ------- | -------- | --------- |
| Icon, color, border, tint | `getItemTypeStyle(icon)` (exists) | icon |
| Label, slug, Pro flag | `SYSTEM_ITEM_TYPES` + helpers (exist) | name |
| Read-mode rendering | `content/ItemContent.tsx` → Text/Url/File | contentType |
| Form inputs | `fields/ItemContentFields.tsx` → Text/Url/File | contentType |
| Text flavor (code vs Markdown, show language select, placeholder) | `ITEM_TYPE_UI` config consumed by `TextContent` / `TextFields` | name |
| Validation of content fields | `contentSchemas[contentType]` | contentType |

A suggested `ITEM_TYPE_UI` entry (UI-only, so it belongs with the components and not in the seeded constant):

```ts
snippet: { textMode: "code",     showLanguage: true,  defaultLanguage: "typescript" },
command: { textMode: "code",     showLanguage: true,  defaultLanguage: "bash" },
prompt:  { textMode: "markdown", showLanguage: false },
note:    { textMode: "markdown", showLanguage: false },
```

Adding a new TEXT/URL/FILE-backed type (custom types later) then needs **no action or route change**. At most it needs a config entry. Unknown types fall back to the contentType default (plain text).

---

## 7. Component responsibilities

| Component | Kind | Responsibility |
| --------- | ---- | -------------- |
| `items/[type]/page.tsx` | server | Validate slug, resolve the type, render the header and a `<Suspense>`-wrapped list and drawer |
| `ItemsPageHeader` | server | Type icon, color, plural label, item count, "New \<type\>" link (`?new=1`) |
| `ItemGrid` | server | Render `ItemCard`s (pinned first) or an empty state ("No snippets yet") |
| `ItemCard` (exists) | server | Summary card. Becomes a link that opens the drawer |
| `ItemDrawer` | client | shadcn `Sheet`. Opens and closes from search params, switches between view and edit, closes on delete |
| `ItemDetailView` | client | Title, description, `ItemContent`, tags, collections, dates, `ItemActions` |
| `ItemActions` | client | Favorite, pin, copy to clipboard (+ `markItemUsed`), edit, delete. Calls actions in `startTransition` and toasts the result |
| `ItemForm` | client | Shared create/edit form: base fields + `ItemContentFields` + tags. `useActionState`, client-side Zod (same schemas), toasts on error |
| `ItemContentFields` | client | Picks `TextFields` / `UrlField` / `FileField` by `contentType` |
| `ItemContent` | client | Picks `TextContent` / `UrlContent` / `FileContent` by `contentType` |
| `ItemDeleteDialog` | client | `AlertDialog` confirm → `deleteItem` |

Components already in the project that get reused: `Sheet`, `AlertDialog`, `Badge`, `Card`, `Skeleton`, `Sonner`, `getItemTypeStyle`, `formatItemDate`.
Needed later (not installed): textarea, select (language), a code highlighter, and a Markdown renderer. Pick these when the drawer is built.

---

## 8. Request flows

**List:** `/items/prompts` → proxy auth check → `page.tsx` resolves `prompt` → `<Suspense>` → `getItemsByType(userId, typeId)` → `ItemGrid`.

**Open:** click card → `?item=abc` → server re-renders → `getItemById(userId, "abc")` → `ItemDrawer` opens with `ItemDetailView`. A missing or foreign id shows a "not found" state in the drawer.

**Create:** "New prompt" → `?new=1` → `ItemForm` (`itemTypeId` hidden) → `createItem` → `refresh()` → drawer switches to `?item=<newId>` → toast "Prompt created".

**Edit:** drawer "Edit" → `ItemForm` prefilled → `updateItem(id)` → `refresh()` → back to view mode → toast.

**Delete:** `ItemDeleteDialog` → `deleteItem(id)` → `refresh()` → drawer closes (param removed) → toast.

---

## 9. Suggested build order

1. `itemTypeFromSlug`, `getItemTypeBySlug`, `getItemsByType`, the `/items/[type]` page with the grid and empty state, and the proxy matcher update.
2. `getItemById`, `ItemDrawer`, `ItemDetailView` and `ItemContent` (read-only, all three content types).
3. `src/lib/validations/items.ts`, `src/actions/items.ts`, `ItemForm` with TEXT and URL fields, and create/edit/delete.
4. Favorite, pin, copy and `markItemUsed`.
5. FILE types: `/api/upload` (R2 presigned), `FileField`, `FileContent`, and Pro gating.

## 10. Open decisions

- **Tag input UX** (free text chips vs autocomplete from the user's existing tags).
- **Moving the dashboard and sidebar from the demo `userScope` to the session user.** Should it happen before or alongside item CRUD? Otherwise items created by real users won't show on the dashboard.
- **Assigning collections** in `ItemForm` now, or as a separate "Add to collection" action later.
- **The code/Markdown libraries** for highlighting and rendering.
- **The research prompt's sources are stale:** it references `docs/content-types.md` (now `docs/item-types.md`) and `src/lib/constants.tsx` (now `src/lib/constants/item-types.ts`).
