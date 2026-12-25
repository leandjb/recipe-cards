export const CATALOG_PAGE_SIZE = 12;

export interface PageRange {
  page: number;
  pageCount: number;
  start: number;
  end: number;
}

export const paginate = (
  matchCount: number,
  requestedPage: number,
  pageSize: number = CATALOG_PAGE_SIZE,
): PageRange => {
  const pageCount = Math.max(1, Math.ceil(matchCount / pageSize));
  const page = Math.min(Math.max(requestedPage, 1), pageCount);
  const start = (page - 1) * pageSize;
  return { page, pageCount, start, end: Math.min(start + pageSize, matchCount) };
};
