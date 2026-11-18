## Do NOT add
- No `stripe` package, no src/lib/stripe.ts, no STRIPE_* env vars
- No stripeCustomerId / stripeSubscriptionId fields
- No checkout, portal or webhook routes, no Stripe CLI

## 1. Database
- Add `isPro Boolean @default(false)` to the User model with a Prisma migration (prisma migrate dev, not db push).

## 2. Usage limits — src/lib/usage.ts
- `MAX_ITEMS = 50`, `MAX_COLLECTIONS = 3`
- `getUserUsage(userId, isPro)` → item/collection counts + canCreateItem / canCreateCollection
- `canCreateItem(userId, isPro)`, `canCreateCollection(userId, isPro)`
- Pro users bypass all limits.
- Unit tests in src/lib/usage.test.ts (under limit, exactly at limit, Pro bypass), with Prisma count mocked.

## 3. Session
- Add `isPro: boolean` to Session.user and `isPro?: boolean` to JWT in src/types/next-auth.d.ts.
- In src/auth.ts, sync isPro from the database in the jwt callback and pass it to session.user.

## 4. Feature gates (server-side, not just hidden in UI)
- createItem: file and image types require Pro → "File and image uploads require Pro." Then check canCreateItem → "You've reached the Free limit of 50 items. Upgrade to Pro for unlimited items."
- createCollection: check canCreateCollection → "You've reached the Free limit of 3 collections. Upgrade to Pro for unlimited collections."
- /api/upload: after the auth check, read isPro from the database and return 403 if not Pro.
- Users already over a limit keep their existing items/collections, they just can't create new ones.
- In the New Item dialog, show File and Image as locked for Free users with a short "Pro" label, instead of letting them fail on submit.

## 5. Demo plan switch
- Server action `setDemoPlan(plan: "pro" | "free")` in src/actions/billing.ts. It checks auth() and only changes the signed-in user's own isPro. Same response shape as the other actions.
- After success: toast ("Welcome to DevStash Pro!" / "Switched to Free"), then router.refresh() so the session and UI update.

## 6. Billing section in Settings
- New client component src/components/settings/BillingSettings.tsx, placed between the Editor and Account sections.
- Props: isPro, itemCount, collectionCount (from getUserUsage on the server).
- Shows a plan badge (Free / Pro).
- Free: usage "{itemCount}/50 items" and "{collectionCount}/3 collections", plus an "Upgrade to Pro (demo)" button.
- Pro: "Unlimited items and collections" and a "Switch back to Free" button.
- A clear note on both: "Demo mode — no real payments. Pricing is shown for illustration."
- Loading spinner on the active button, buttons disabled while loading, toast.error on failure.

## 7. Homepage pricing
- The Pro "Get started" button goes to /settings if signed in, /register if signed out.

## Testing
- Unit tests for usage.ts and setDemoPlan (auth mocked).
- In the browser as the demo user: switch Free ↔ Pro, check that the File/Image lock, the collection limit and the upload 403 work on Free, and that Pro has no limits.
- Run npm test, lint and npm run build.