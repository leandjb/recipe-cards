// Flavor ids grouped as in the recipe-schema spec. Spanish labels live in the copy module.
export const flavorGroups = Object.freeze([
  'basic-tastes',
  'chemical-sensations',
  'aromas',
] as const);

export type FlavorGroup = (typeof flavorGroups)[number];

export interface FlavorEntry {
  readonly id: string;
  readonly group: FlavorGroup;
  readonly urlSlug?: string;
}

export const flavors = Object.freeze([
  { id: 'sweet', group: 'basic-tastes', urlSlug: 'dulce' },
  { id: 'salty', group: 'basic-tastes', urlSlug: 'salado' },
  { id: 'sour', group: 'basic-tastes', urlSlug: 'acido' },
  { id: 'bitter', group: 'basic-tastes', urlSlug: 'amargo' },
  { id: 'umami', group: 'basic-tastes', urlSlug: 'umami' },
  { id: 'spicy', group: 'chemical-sensations', urlSlug: 'picante' },
  { id: 'cooling', group: 'chemical-sensations' },
  { id: 'astringent', group: 'chemical-sensations' },
  { id: 'smoky', group: 'aromas' },
  { id: 'citrusy', group: 'aromas' },
  { id: 'herbal', group: 'aromas' },
  { id: 'spiced', group: 'aromas' },
  { id: 'toasted', group: 'aromas' },
  { id: 'earthy', group: 'aromas' },
  { id: 'dairy', group: 'aromas' },
  { id: 'fruity', group: 'aromas' },
  { id: 'floral', group: 'aromas' },
] as const satisfies readonly FlavorEntry[]);

export type FlavorId = (typeof flavors)[number]['id'];

// The flavors offered as filters: the five basic tastes plus spicy.
export const mainFlavorIds = Object.freeze([
  'sweet',
  'salty',
  'sour',
  'bitter',
  'umami',
  'spicy',
] as const satisfies readonly FlavorId[]);

export const isFlavorId = (value: unknown): value is FlavorId =>
  flavors.some((flavor) => flavor.id === value);

export const isBasicTaste = (value: unknown): boolean =>
  flavors.some((flavor) => flavor.group === 'basic-tastes' && flavor.id === value);
