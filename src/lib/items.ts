import type { MockItem } from "@/lib/mock-data";

export function getPinnedItems(items: MockItem[]): MockItem[] {
  return items.filter((item) => item.isPinned);
}

// Most recently used first; never-used items fall back to their creation date.
export function getRecentItems(items: MockItem[], limit = 10): MockItem[] {
  return [...items]
    .sort((a, b) => (b.lastUsedAt ?? b.createdAt).localeCompare(a.lastUsedAt ?? a.createdAt))
    .slice(0, limit);
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatItemDate(iso: string): string {
  return DATE_FORMAT.format(new Date(iso));
}
