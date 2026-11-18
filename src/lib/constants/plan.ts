// Free plan limits. Pro users have none. Client-safe, so the Billing settings can show them.
export const MAX_ITEMS = 50;
export const MAX_COLLECTIONS = 3;

export const DEMO_PLANS = ["pro", "free"] as const;

const ITEM_LIMIT_REACHED = `You've reached the Free limit of ${MAX_ITEMS} items.`;
const COLLECTION_LIMIT_REACHED = `You've reached the Free limit of ${MAX_COLLECTIONS} collections.`;

export const PLAN_MESSAGES = {
  uploadsRequirePro: "File and image uploads require Pro.",
  aiRequiresPro: "AI features require Pro.",
  // Shown in the dialogs, followed by an "Upgrade in Settings" link.
  itemLimitReached: ITEM_LIMIT_REACHED,
  collectionLimitReached: COLLECTION_LIMIT_REACHED,
  // Returned by the server actions.
  itemLimit: `${ITEM_LIMIT_REACHED} Upgrade to Pro for unlimited items.`,
  collectionLimit: `${COLLECTION_LIMIT_REACHED} Upgrade to Pro for unlimited collections.`,
} as const;
