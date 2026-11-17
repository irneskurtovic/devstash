import type { ItemDetail, ItemDetailJson } from "@/types/item";

// Restores Date fields on an item from GET /api/items/[id].
export function parseItemDetail(json: ItemDetailJson): ItemDetail {
  return {
    ...json,
    createdAt: new Date(json.createdAt),
    updatedAt: new Date(json.updatedAt),
    lastUsedAt: json.lastUsedAt ? new Date(json.lastUsedAt) : null,
  };
}

// What the Copy actions put on the clipboard: text content, the link, or the file URL.
// File URLs are app paths, so they're resolved against `origin` when one is given.
export function getItemCopyText(
  item: Pick<ItemDetail, "contentType" | "content" | "url" | "fileUrl">,
  origin?: string,
): string | null {
  switch (item.contentType) {
    case "URL":
      return item.url;
    case "FILE":
      return item.fileUrl && origin ? new URL(item.fileUrl, origin).href : item.fileUrl;
    default:
      return item.content;
  }
}

interface ItemDetailResponse {
  success: boolean;
  data: ItemDetailJson | null;
  error: string | null;
}

export async function fetchItemDetail(id: string, signal?: AbortSignal): Promise<ItemDetail> {
  const response = await fetch(`/api/items/${encodeURIComponent(id)}`, { signal });
  const body = (await response.json().catch(() => null)) as ItemDetailResponse | null;
  if (!response.ok || !body?.success || !body.data) {
    throw new Error(body?.error ?? "Could not load this item.");
  }
  return parseItemDetail(body.data);
}

// Loads an item and returns its copy text (for card quick copy, where the summary has no content).
export async function fetchItemCopyText(id: string, origin: string): Promise<string | null> {
  return getItemCopyText(await fetchItemDetail(id), origin);
}
