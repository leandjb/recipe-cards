export interface FilterSelection {
  mealTypes: readonly string[];
  diets: readonly string[];
  mainFlavors: readonly string[];
  equipment: readonly string[];
  difficulty: readonly number[];
}

export interface FilterIndexEntry {
  slug: string;
  mealTypes: readonly string[];
  diets: readonly string[];
  mainFlavors: readonly string[];
  difficulty: number;
  equipmentOptions: readonly (readonly string[])[];
}

const matchesAny = (selected: readonly string[], values: readonly string[]): boolean =>
  selected.length === 0 || selected.some((value) => values.includes(value));

export const matches = (entry: FilterIndexEntry, selection: FilterSelection): boolean => {
  if (!matchesAny(selection.mealTypes, entry.mealTypes)) {
    return false;
  }
  if (!matchesAny(selection.diets, entry.diets)) {
    return false;
  }
  if (!matchesAny(selection.mainFlavors, entry.mainFlavors)) {
    return false;
  }
  if (selection.difficulty.length > 0 && !selection.difficulty.includes(entry.difficulty)) {
    return false;
  }
  if (selection.equipment.length === 0) {
    return true;
  }

  const selected = new Set(selection.equipment);
  return entry.equipmentOptions.some(
    (option) => option.length > 0 && option.every((equipment) => selected.has(equipment)),
  );
};
