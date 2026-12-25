import { mealTypes } from '../domain/meal-types.ts';
import { diets } from '../domain/diets.ts';
import { flavors, mainFlavorIds } from '../domain/flavors.ts';
import { equipment } from '../domain/equipment.ts';
import { difficultyLevels } from '../domain/difficulty.ts';

export interface FilterSelection {
  mealTypes: string[];
  diets: string[];
  mainFlavors: string[];
  equipment: string[];
  difficulty: number[];
}

const valuesFromSlugs = <TId extends string>(
  params: URLSearchParams,
  parameter: string,
  entries: readonly { id: TId; urlSlug?: string }[],
): TId[] => {
  const slugs = params.getAll(parameter);
  const values: TId[] = [];
  for (const slug of slugs) {
    const entry = entries.find((candidate) => candidate.urlSlug === slug);
    if (entry && !values.includes(entry.id)) {
      values.push(entry.id);
    }
  }
  return values;
};

export const parseSelection = (search: string | URLSearchParams): FilterSelection => {
  const params =
    typeof search === 'string'
      ? new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
      : search;

  const mainFlavorEntries = flavors.filter((entry) =>
    mainFlavorIds.includes(entry.id as (typeof mainFlavorIds)[number]),
  );

  const difficulty = params
    .getAll('dificultad')
    .map((value) => Number(value))
    .filter(
      (value, index, values) =>
        difficultyLevels.includes(value as (typeof difficultyLevels)[number]) &&
        values.indexOf(value) === index,
    );

  return {
    mealTypes: valuesFromSlugs(params, 'comida', mealTypes),
    diets: valuesFromSlugs(params, 'dieta', diets),
    mainFlavors: valuesFromSlugs(params, 'sabor', mainFlavorEntries),
    equipment: valuesFromSlugs(params, 'cocina', equipment),
    difficulty,
  };
};

const slugForId = <TId extends string>(
  id: TId,
  entries: readonly { id: TId; urlSlug?: string }[],
): string | undefined => entries.find((entry) => entry.id === id)?.urlSlug;

export const parsePage = (params: URLSearchParams): number => {
  const value = params.get('pagina');
  return value !== null && /^[1-9]\d*$/.test(value) ? Number(value) : 1;
};

export const serializeSelection = (selection: FilterSelection, page = 1): string => {
  const params = new URLSearchParams();
  const mealValues = selection.mealTypes
    .map((id) => slugForId(id as (typeof mealTypes)[number]['id'], mealTypes))
    .filter((slug): slug is string => slug !== undefined);
  const dietValues = selection.diets
    .map((id) => slugForId(id as (typeof diets)[number]['id'], diets))
    .filter((slug): slug is string => slug !== undefined);
  const flavorValues = selection.mainFlavors
    .map((id) =>
      slugForId(
        id as (typeof mainFlavorIds)[number],
        flavors.filter((entry) =>
          mainFlavorIds.includes(entry.id as (typeof mainFlavorIds)[number]),
        ),
      ),
    )
    .filter((slug): slug is string => slug !== undefined);
  const equipmentValues = selection.equipment
    .map((id) => slugForId(id, equipment))
    .filter((slug): slug is string => slug !== undefined);

  if (mealValues.length > 0) {
    mealValues.forEach((value) => {
      params.append('comida', value);
    });
  }
  if (dietValues.length > 0) {
    dietValues.forEach((value) => {
      params.append('dieta', value);
    });
  }
  if (flavorValues.length > 0) {
    flavorValues.forEach((value) => {
      params.append('sabor', value);
    });
  }
  if (equipmentValues.length > 0) {
    equipmentValues.forEach((value) => {
      params.append('cocina', value);
    });
  }
  if (selection.difficulty.length > 0) {
    [...new Set(selection.difficulty)].forEach((value) => {
      params.append('dificultad', String(value));
    });
  }

  if (page > 1) {
    params.set('pagina', String(page));
  }

  return params.toString();
};
