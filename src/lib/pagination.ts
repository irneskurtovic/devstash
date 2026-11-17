import type { PageLink } from "@/types/pagination";

// The `?page=` search param as a page number; anything that isn't a positive integer means page 1.
export function parsePageParam(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || !/^\d+$/.test(raw)) return 1;
  const page = Number(raw);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

// Number of pages for `total` records; an empty list still has one (empty) page.
export function getPageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}

// Records to skip to reach `page` (1-based).
export function pageOffset(page: number, perPage: number): number {
  return (page - 1) * perPage;
}

// Page numbers to link to: always the first, last and current page plus `siblings` on each side,
// with "ellipsis" for each gap. A gap of a single page shows that page instead.
export function paginationRange(current: number, pageCount: number, siblings = 1): PageLink[] {
  const pages = new Set([1, pageCount]);
  for (let page = current - siblings; page <= current + siblings; page++) {
    if (page >= 1 && page <= pageCount) pages.add(page);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const links: PageLink[] = [];
  for (const page of sorted) {
    const previous = links.at(-1);
    if (typeof previous === "number" && page - previous === 2) links.push(previous + 1);
    else if (typeof previous === "number" && page - previous > 2) links.push("ellipsis");
    links.push(page);
  }
  return links;
}

// Link to a page of a list; page 1 is the bare path.
export function pageHref(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}?page=${page}`;
}
