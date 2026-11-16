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

// What the Copy action puts on the clipboard: text content, the link, or the file URL.
export function getItemCopyText(item: Pick<ItemDetail, "contentType" | "content" | "url" | "fileUrl">): string | null {
  switch (item.contentType) {
    case "URL":
      return item.url;
    case "FILE":
      return item.fileUrl;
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
