import type { MockCollection, MockItem, MockItemType } from "@/lib/mock-data";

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

// All collections, most recently used first.
export function sortCollectionsByActivity(
  collections: MockCollection[],
  items: MockItem[],
): MockCollection[] {
  const activity = lastActivityByCollection(items);
  return [...collections].sort((a, b) =>
    (activity.get(b.id) ?? "").localeCompare(activity.get(a.id) ?? ""),
  );
}

// Item types present in a collection, most common first (ties keep `itemTypes` order).
export function getCollectionTypes(
  collectionId: string,
  items: MockItem[],
  itemTypes: MockItemType[],
): MockItemType[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.collectionIds.includes(collectionId)) {
      counts.set(item.itemTypeId, (counts.get(item.itemTypeId) ?? 0) + 1);
    }
  }
  return itemTypes
    .filter((type) => counts.has(type.id))
    .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0));
}
