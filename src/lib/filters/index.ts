import { mainFlavorIds } from '../domain/flavors.ts';
import { equipmentOptions, type MethodAlternative } from './equipment.ts';
import type { EquipmentId } from '../domain/equipment.ts';

export interface IndexRecipe {
  readonly slug?: string | undefined;
  readonly id?: string | undefined;
  readonly title: string;
  readonly mealTypes: readonly string[];
  readonly diets: readonly string[];
  readonly flavors: readonly string[];
  readonly difficulty: number;
  readonly methods: readonly string[];
  readonly alternatives?: readonly MethodAlternative[] | undefined;
}

export interface FilterIndexEntry {
  slug: string;
  mealTypes: readonly string[];
  diets: readonly string[];
  mainFlavors: readonly string[];
  difficulty: number;
  equipmentOptions: readonly (readonly EquipmentId[])[];
}

const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

const recipeSlug = (recipe: IndexRecipe): string =>
  recipe.slug ?? recipe.id ?? slugify(recipe.title);

export const buildFilterIndex = (recipes: readonly IndexRecipe[]): FilterIndexEntry[] =>
  recipes.map((recipe) => ({
    slug: recipeSlug(recipe),
    mealTypes: [...recipe.mealTypes],
    diets: [...recipe.diets],
    mainFlavors: recipe.flavors.filter((flavor) =>
      mainFlavorIds.includes(flavor as (typeof mainFlavorIds)[number]),
    ),
    difficulty: recipe.difficulty,
    equipmentOptions: equipmentOptions(recipe.methods, recipe.alternatives),
  }));
