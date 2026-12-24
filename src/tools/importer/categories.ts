// Maps MedlinePlus category pages to Casa Icaco meal types and diets.
import { parse } from 'node-html-parser';
import { diets, type DietId } from '../../lib/domain/diets.ts';
import { mealTypes, type MealTypeId } from '../../lib/domain/meal-types.ts';

export const RECIPES_URL = 'https://medlineplus.gov/spanish/recetas/';

const RECIPE_LINK = /^https:\/\/medlineplus\.gov\/spanish\/recetas\/([a-z0-9-]+)\/$/u;

const mealTypeBySlug = new Map<string, MealTypeId>(mealTypes.map(({ id, slug }) => [slug, id]));
const dietBySlug = new Map<string, DietId>(
  diets.flatMap(({ id, slug }) => (slug === null ? [] : [[slug, id] as const])),
);

// The sixteen category slugs: eleven meal types and five diets.
export const CATEGORY_SLUGS: readonly string[] = Object.freeze([
  ...mealTypeBySlug.keys(),
  ...dietBySlug.keys(),
]);

export interface CategoryEntry {
  readonly mealTypes: MealTypeId[];
  readonly diets: DietId[];
}

// Recipe slugs linked from a category page, once each, in page order.
export function parseCategoryLinks(html: string): string[] {
  const slugs = parse(html)
    .querySelectorAll('a[href]')
    .flatMap((link) => {
      const slug = RECIPE_LINK.exec(link.getAttribute('href') ?? '')?.[1];
      return slug === undefined || CATEGORY_SLUGS.includes(slug) ? [] : [slug];
    });
  return [...new Set(slugs)];
}

// Builds the categories of every linked recipe from category pages keyed by category slug.
// Meal types and diets keep catalog order, so snapshots are deterministic.
export function buildCategoryMap(pages: ReadonlyMap<string, string>): Map<string, CategoryEntry> {
  const unknown = [...pages.keys()].filter((slug) => !CATEGORY_SLUGS.includes(slug));
  if (unknown.length > 0) {
    throw new Error(`Unknown category page(s): ${unknown.join(', ')}`);
  }
  const map = new Map<string, CategoryEntry>();
  const entryFor = (slug: string): CategoryEntry => {
    const existing = map.get(slug);
    if (existing !== undefined) {
      return existing;
    }
    const created: CategoryEntry = { mealTypes: [], diets: [] };
    map.set(slug, created);
    return created;
  };
  for (const category of CATEGORY_SLUGS) {
    const html = pages.get(category);
    if (html === undefined) {
      continue;
    }
    const mealType = mealTypeBySlug.get(category);
    const diet = dietBySlug.get(category);
    for (const slug of parseCategoryLinks(html)) {
      const entry = entryFor(slug);
      if (mealType !== undefined) {
        entry.mealTypes.push(mealType);
      }
      if (diet !== undefined) {
        entry.diets.push(diet);
      }
    }
  }
  return map;
}
