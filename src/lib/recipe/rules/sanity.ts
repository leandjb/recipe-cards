import type { ContentRule } from './rule.ts';

export const MAX_METRIC_QUANTITY = 1000;
export const MAX_SALT_GRAMS = 2.5;

const SALT = /^sal(?![\p{L}\p{N}])/iu;

export const sanityRule: ContentRule = (recipe, { slug }) =>
  recipe.ingredients.flatMap((item, index) => {
    const path = `ingredients.${String(index)}.quantity`;
    const quantity = item.quantity ?? 0;
    if ((item.unit === 'g' || item.unit === 'ml') && quantity > MAX_METRIC_QUANTITY) {
      return [
        {
          slug,
          path,
          message: `More than ${String(MAX_METRIC_QUANTITY)} ${item.unit} for one portion`,
        },
      ];
    }
    if (item.unit === 'g' && SALT.test(item.name.trim()) && quantity > MAX_SALT_GRAMS) {
      return [
        { slug, path, message: `More than ${String(MAX_SALT_GRAMS)} g of salt for one portion` },
      ];
    }
    return [];
  });
