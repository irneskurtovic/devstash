// One page of a paginated list. `page` is the page actually returned (clamped to the last page).
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

// An entry in the page links: a page number or a gap between non-adjacent numbers.
export type PageLink = number | "ellipsis";
