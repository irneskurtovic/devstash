import "server-only";

import { getAllCollections } from "@/lib/db/collections";
import { getSearchItems } from "@/lib/db/items";
import type { SearchData } from "@/types/search";

// Everything the command palette searches for one user: all items and collections, most recently used first.
export async function getSearchData(userId: string): Promise<SearchData> {
  const [items, collections] = await Promise.all([getSearchItems(userId), getAllCollections(userId)]);
  return {
    items,
    collections: collections.map(({ id, name, itemCount }) => ({ id, name, itemCount })),
  };
}
