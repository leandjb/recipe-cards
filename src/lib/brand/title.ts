import { copy } from '../copy/es-co';

// Builds the document title: `<page> · Casa Icaco`, or `Casa Icaco · <slogan>` for the home page.
export function pageTitle(page?: string): string {
  const { name, slogan } = copy.brand;
  const parts = page === undefined ? [name, slogan] : [page, name];
  return parts.join(copy.meta.titleSeparator);
}
