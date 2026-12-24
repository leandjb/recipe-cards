import type { Snapshot } from './snapshot.ts';

// A recipe is low-carb when its source reports at most this many grams per portion.
export const LOW_CARB_MAX_GRAMS = 20;

export const deriveLowCarb = (snapshot: Snapshot): boolean =>
  snapshot.carbohydratesPerServingGrams !== null &&
  snapshot.carbohydratesPerServingGrams <= LOW_CARB_MAX_GRAMS;
