import { deriveLowCarb, LOW_CARB_MAX_GRAMS } from '../low-carb.ts';
import type { ContentRule } from './rule.ts';

// The low-carb label is derived from the source nutrition, so it must match it exactly.
export const lowCarbRule: ContentRule = (recipe, { slug, snapshot }) => {
  const declared = recipe.diets.includes('low-carb');
  const derived = deriveLowCarb(snapshot);
  if (declared === derived) {
    return [];
  }
  const grams = snapshot.carbohydratesPerServingGrams;
  const reported = grams === null ? 'no carbohydrate value' : `${String(grams)} g of carbohydrates`;
  return [
    {
      slug,
      path: 'diets',
      message: derived
        ? `Add low-carb: the source reports ${reported} per serving (at most ${String(LOW_CARB_MAX_GRAMS)} g)`
        : `Remove low-carb: the source reports ${reported} per serving`,
    },
  ];
};
