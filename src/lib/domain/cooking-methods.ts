import type { EquipmentId } from './equipment';

export interface CookingMethodEntry {
  readonly id: string;
  readonly icon: string;
  // The equipment the method needs, or null when it needs none.
  readonly equipment: EquipmentId | null;
}

// The twelve cooking methods in display order. Icon names match files in src/assets/icons/.
export const cookingMethods = Object.freeze([
  { id: 'no-cook', icon: 'no-cook', equipment: null },
  { id: 'boiled', icon: 'boiled', equipment: 'stove' },
  { id: 'steamed', icon: 'steamed', equipment: 'stove' },
  { id: 'sauteed', icon: 'sauteed', equipment: 'stove' },
  { id: 'griddled', icon: 'griddled', equipment: 'stove' },
  { id: 'fried', icon: 'fried', equipment: 'stove' },
  { id: 'oven-baked', icon: 'oven-baked', equipment: 'oven' },
  { id: 'air-fried', icon: 'air-fried', equipment: 'air-fryer' },
  { id: 'grilled', icon: 'grilled', equipment: 'grill' },
  { id: 'stewed', icon: 'stewed', equipment: 'stove' },
  { id: 'pressure-cooked', icon: 'pressure-cooked', equipment: 'pressure-cooker' },
  { id: 'microwaved', icon: 'microwaved', equipment: 'microwave' },
] as const satisfies readonly CookingMethodEntry[]);

export type CookingMethod = (typeof cookingMethods)[number];
export type CookingMethodId = CookingMethod['id'];

export const isCookingMethodId = (value: unknown): value is CookingMethodId =>
  cookingMethods.some((method) => method.id === value);
