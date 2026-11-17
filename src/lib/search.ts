import type { SearchCollection, SearchData, SearchItem, SearchResults } from "@/types/search";

export const CONTENT_PREVIEW_LENGTH = 160;

// Result caps: with an empty query the palette shows the most recent entries.
export const SEARCH_LIMITS = {
  items: 20,
  collections: 8,
  emptyItems: 6,
  emptyCollections: 4,
} as const;

// Collapses whitespace and cuts text to `maxLength` characters (with an ellipsis); null when blank.
export function contentPreview(text: string | null | undefined, maxLength = CONTENT_PREVIEW_LENGTH): string | null {
  const collapsed = text?.replace(/\s+/g, " ").trim();
  if (!collapsed) return null;
  if (collapsed.length <= maxLength) return collapsed;
  return `${collapsed.slice(0, maxLength - 1).trimEnd()}…`;
}

function isWordStart(text: string, index: number): boolean {
  return index === 0 || /[\s\-_./:#@]/.test(text[index - 1]);
}

// Scores how well `term` matches `text` (both compared case-insensitively); 0 means no match.
// Substring matches score 100–300 (word starts and earlier positions rank higher).
// With `fuzzy`, the term's characters in order with gaps (e.g. "dkr" → "docker") score below 100.
export function matchScore(term: string, text: string, fuzzy = false): number {
  const query = term.toLowerCase();
  const target = text.toLowerCase();
  if (!query) return 1;
  if (!target) return 0;

  const index = target.indexOf(query);
  if (index !== -1) {
    return 200 + (isWordStart(target, index) ? 100 : 0) - Math.min(index, 99);
  }
  if (!fuzzy) return 0;

  let points = 0;
  let from = 0;
  let previous = -2;
  for (const char of query) {
    const found = target.indexOf(char, from);
    if (found === -1) return 0;
    points += (found === previous + 1 ? 2 : 0) + (isWordStart(target, found) ? 2 : 0) + 1;
    previous = found;
    from = found + 1;
  }
  // Normalised to 1–99 (each character can earn at most 5 points).
  return Math.max(1, Math.round((points / (query.length * 5)) * 99));
}

interface SearchField {
  text: string | null;
  weight: number;
  fuzzy?: boolean;
}

// Every whitespace-separated term must match at least one field; the best field per term counts.
function scoreFields(terms: string[], fields: SearchField[]): number {
  let total = 0;
  for (const term of terms) {
    let best = 0;
    for (const { text, weight, fuzzy } of fields) {
      if (text) best = Math.max(best, matchScore(term, text, fuzzy) * weight);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

function itemFields(item: SearchItem): SearchField[] {
  return [
    { text: item.title, weight: 3, fuzzy: true },
    { text: item.type.name, weight: 2 },
    ...item.tags.map((tag) => ({ text: tag, weight: 2 })),
    { text: item.description, weight: 1 },
    { text: item.preview, weight: 1 },
  ];
}

function collectionFields(collection: SearchCollection): SearchField[] {
  return [{ text: collection.name, weight: 3, fuzzy: true }];
}

// Best matches first; equal scores keep the input order (most recent first).
function rank<T>(entries: T[], terms: string[], fields: (entry: T) => SearchField[], limit: number): T[] {
  return entries
    .map((entry, index) => ({ entry, index, score: scoreFields(terms, fields(entry)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ entry }) => entry);
}

export function searchTerms(query: string): string[] {
  return query.trim().split(/\s+/).filter(Boolean);
}

// Filters and ranks the palette data for a query. Runs on the client on every keystroke.
export function searchPalette(data: SearchData, query: string): SearchResults {
  const terms = searchTerms(query);
  if (terms.length === 0) {
    return {
      items: data.items.slice(0, SEARCH_LIMITS.emptyItems),
      collections: data.collections.slice(0, SEARCH_LIMITS.emptyCollections),
    };
  }
  return {
    items: rank(data.items, terms, itemFields, SEARCH_LIMITS.items),
    collections: rank(data.collections, terms, collectionFields, SEARCH_LIMITS.collections),
  };
}
