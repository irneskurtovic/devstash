import type { MockCollection, MockItem } from "@/lib/mock-data";

// Latest `lastUsedAt` of any item in each collection (ISO string compare is chronological).
function lastActivityByCollection(items: MockItem[]): Map<string, string> {
  const activity = new Map<string, string>();
  for (const item of items) {
    if (!item.lastUsedAt) continue;
    for (const id of item.collectionIds) {
      const current = activity.get(id);
      if (!current || item.lastUsedAt > current) activity.set(id, item.lastUsedAt);
    }
  }
  return activity;
}

export function getRecentCollections(
  collections: MockCollection[],
  items: MockItem[],
  limit = 5,
): MockCollection[] {
  const activity = lastActivityByCollection(items);
  return collections
    .filter((c) => !c.isFavorite)
    .sort((a, b) => (activity.get(b.id) ?? "").localeCompare(activity.get(a.id) ?? ""))
    .slice(0, limit);
}
