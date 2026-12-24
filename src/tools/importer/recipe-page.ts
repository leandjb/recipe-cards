// Extracts the source data of one MedlinePlus recipe page. Each field comes from the
// schema.org Recipe JSON-LD when it is present and valid, and from the page markup otherwise.
import { parse, type HTMLElement } from 'node-html-parser';
import {
  parseGrams,
  parseIsoDuration,
  parseServings,
  parseSpanishDuration,
} from '../../lib/recipe/parse.ts';
import type { Snapshot } from '../../lib/recipe/snapshot.ts';
import { RECIPES_URL } from './categories.ts';

export type RecipePage = Omit<Snapshot, 'retrievedAt' | 'mealTypes' | 'diets' | 'photoSha256'>;

// The Food Hero author credit, with its accent written as an escape so this file stays ASCII.
export const FOOD_HERO = 'H\u00e9roe de Alimentos';

// Labels of the markup recipe info, with accents written as escapes.
const PREP_LABEL = 'Tiempo de preparaci\u00f3n';
const COOK_LABEL = 'Tiempo de cocci\u00f3n';
const SERVINGS_LABEL = 'Porciones';
const CARBS_LABEL = 'Carbohidrato Total';
const INGREDIENTS_HEADING = 'Ingredientes';
const INSTRUCTIONS_HEADING = 'Preparaci\u00f3n';

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null;
const asString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim().length > 0 ? clean(value) : undefined;
const clean = (text: string): string => text.replace(/\s+/gu, ' ').trim();

const findRecipeJsonLd = (root: HTMLElement): JsonObject | undefined => {
  for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data: unknown = JSON.parse(script.rawText);
      const candidates: unknown[] = Array.isArray(data)
        ? data
        : isObject(data) && Array.isArray(data['@graph'])
          ? data['@graph']
          : [data];
      const recipe = candidates.find((item) => isObject(item) && item['@type'] === 'Recipe');
      if (isObject(recipe)) {
        return recipe;
      }
    } catch {
      // Invalid JSON-LD counts as absent; the markup fallback applies.
    }
  }
  return undefined;
};

const tryParse = <T>(parser: () => T): T | undefined => {
  try {
    return parser();
  } catch {
    return undefined;
  }
};

const ldStrings = (value: unknown): string[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const items = value.flatMap((item): unknown[] =>
    isObject(item) && Array.isArray(item['itemListElement']) ? item['itemListElement'] : [item],
  );
  const texts = items.flatMap((item) => {
    const text = asString(isObject(item) ? item['text'] : item);
    return text === undefined ? [] : [text];
  });
  return texts.length > 0 ? texts : undefined;
};

const ldAuthor = (value: unknown): string | undefined => {
  const first: unknown = Array.isArray(value) ? value[0] : value;
  return asString(isObject(first) ? first['name'] : first);
};

const ldShareImage = (value: unknown): string | undefined =>
  (Array.isArray(value) ? value : [value]).find(
    (url): url is string => typeof url === 'string' && url.endsWith('_fb.jpg'),
  );

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');

// The text after `<strong>Label:</strong>` in the recipe info block, up to the next tag.
const markupValue = (html: string, label: string): string | undefined =>
  asString(new RegExp(`<strong>${escapeRegExp(label)}:?</strong>:?([^<]*)`, 'u').exec(html)?.[1]);

const NOTES_LABEL = /^notas?\b/iu;
const isListElement = (element: HTMLElement): boolean =>
  element.tagName === 'UL' || element.tagName === 'OL';

// Items of the lists after a heading, up to the next heading or a notes label. Group labels
// such as `Relleno:` between lists are kept as raw lines.
const markupList = (root: HTMLElement, heading: string): string[] | undefined => {
  const title = root.querySelectorAll('h3').find((element) => clean(element.text) === heading);
  const items: string[] = [];
  for (
    let element = title?.nextElementSibling;
    element != null;
    element = element.nextElementSibling
  ) {
    const text = clean(element.text);
    if (element.tagName === 'H3' || NOTES_LABEL.test(text)) {
      break;
    }
    if (isListElement(element)) {
      items.push(...element.querySelectorAll('li').map((item) => clean(item.text)));
    } else if (text.length > 0) {
      items.push(text);
    }
  }
  return items.length > 0 ? items : undefined;
};

const markupMinutes = (html: string, label: string): number => {
  const value = markupValue(html, label);
  return value === undefined ? 0 : parseSpanishDuration(value);
};

const required = <T>(value: T | undefined, field: string, slug: string): T => {
  if (value === undefined) {
    throw new Error(`${slug}: no ${field} found in the page`);
  }
  return value;
};

export function parseRecipePage(html: string, slug: string): RecipePage {
  const root = parse(html);
  const ld = findRecipeJsonLd(root);
  const meta = (selector: string): string | undefined =>
    asString(root.querySelector(selector)?.getAttribute('content'));
  const ldValue = (key: string): unknown => ld?.[key];
  const ldNutrition = ldValue('nutrition');
  const ldDuration = (key: string): number | undefined => {
    const value = asString(ldValue(key));
    return value === undefined ? undefined : tryParse(() => parseIsoDuration(value));
  };
  const ldYield: unknown = ldValue('recipeYield');
  const yieldText = asString(Array.isArray(ldYield) ? ldYield[0] : ldYield);

  return {
    slug,
    url: `${RECIPES_URL}${slug}/`,
    title: required(
      asString(ldValue('name')) ?? asString(root.querySelector('h1')?.text),
      'title',
      slug,
    ),
    description: required(
      asString(ldValue('description')) ?? meta('meta[name="description"]'),
      'description',
      slug,
    ),
    author: required(
      ldAuthor(ldValue('author')) ??
        (root.querySelector('.fh-recipe') === null ? undefined : FOOD_HERO),
      'author',
      slug,
    ),
    prepMinutes: ldDuration('prepTime') ?? markupMinutes(html, PREP_LABEL),
    cookMinutes: ldDuration('cookTime') ?? markupMinutes(html, COOK_LABEL),
    servings: parseServings(
      required(
        (yieldText === undefined ? undefined : tryParse(() => String(parseServings(yieldText)))) ??
          markupValue(html, SERVINGS_LABEL),
        'servings',
        slug,
      ),
    ),
    carbohydratesPerServingGrams:
      parseGrams(
        isObject(ldNutrition) ? asString(ldNutrition['carbohydrateContent']) : undefined,
      ) ?? parseGrams(markupValue(html, CARBS_LABEL)),
    ingredients: required(
      ldStrings(ldValue('recipeIngredient')) ?? markupList(root, INGREDIENTS_HEADING),
      'ingredients',
      slug,
    ),
    instructions: required(
      ldStrings(ldValue('recipeInstructions')) ?? markupList(root, INSTRUCTIONS_HEADING),
      'instructions',
      slug,
    ),
    imageUrl: required(
      meta('meta[property="og:image"]') ?? ldShareImage(ldValue('image')),
      'share image',
      slug,
    ),
  };
}
