import type { DietId } from '../domain/diets.ts';
import type { MealTypeId } from '../domain/meal-types.ts';

// The frozen source data of one MedlinePlus recipe, stored in data/medlineplus/<slug>.json.
export interface Snapshot {
  readonly slug: string;
  readonly url: string;
  readonly retrievedAt: string;
  readonly title: string;
  readonly description: string;
  readonly author: string;
  readonly prepMinutes: number;
  readonly cookMinutes: number;
  readonly servings: number;
  readonly carbohydratesPerServingGrams: number | null;
  readonly ingredients: readonly string[];
  readonly instructions: readonly string[];
  readonly mealTypes: readonly MealTypeId[];
  readonly diets: readonly DietId[];
  readonly imageUrl: string;
  readonly photoSha256: string;
}
