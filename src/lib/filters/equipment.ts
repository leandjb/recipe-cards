import { cookingMethods } from '../domain/cooking-methods.ts';
import { equipment, type EquipmentId } from '../domain/equipment.ts';

export interface MethodAlternative {
  readonly replaces?: string | undefined;
  readonly method?: string | undefined;
}

const equipmentForMethod = (methodId: string): EquipmentId | null => {
  const method = cookingMethods.find((entry) => entry.id === methodId);
  return method?.equipment ?? null;
};

const uniqueEquipment = (items: readonly EquipmentId[]): EquipmentId[] =>
  equipment.map((entry) => entry.id).filter((item) => items.includes(item));

const optionForMethods = (methods: readonly string[]): EquipmentId[] => {
  const equipment = methods
    .map(equipmentForMethod)
    .filter((item): item is EquipmentId => item !== null);
  return uniqueEquipment(equipment);
};

export const equipmentOptions = (
  methods: readonly string[],
  alternatives: readonly MethodAlternative[] = [],
): EquipmentId[][] => {
  const options = [optionForMethods(methods)];

  for (const alternative of alternatives) {
    if (alternative.replaces === undefined || alternative.method === undefined) {
      continue;
    }
    const replacement = alternative.method;
    const swapped = methods.map((method) =>
      method === alternative.replaces ? replacement : method,
    );
    const option = optionForMethods(swapped);
    if (!options.some((existing) => existing.join('|') === option.join('|'))) {
      options.push(option);
    }
  }

  return options;
};
