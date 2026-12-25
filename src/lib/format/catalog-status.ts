export interface CatalogStatusWords {
  statusPrefix: string;
  statusConnector: string;
  statusRangeConnector: string;
  statusUnit: string;
  statusUnitSingular: string;
}

export interface CatalogStatusRange {
  first: number;
  last: number;
  matches: number;
  total: number;
}

export const formatCatalogStatus = (
  { first, last, matches, total }: CatalogStatusRange,
  words: CatalogStatusWords,
): string => {
  const shown =
    first === last
      ? String(first)
      : `${String(first)} ${words.statusRangeConnector} ${String(last)}`;
  const denominator = matches === 0 ? total : matches;
  const unit = denominator === 1 ? words.statusUnitSingular : words.statusUnit;
  return `${words.statusPrefix} ${shown} ${words.statusConnector} ${String(denominator)} ${unit}`;
};

export interface PaginationWords {
  page: string;
  of: string;
}

export const formatPageIndicator = (
  page: number,
  pageCount: number,
  words: PaginationWords,
): string => `${words.page} ${String(page)} ${words.of} ${String(pageCount)}`;
