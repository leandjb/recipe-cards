// Units of ingredient quantities. Spanish labels live in the copy module.
export const units = Object.freeze([
  { id: 'g' },
  { id: 'ml' },
  { id: 'unit' },
  { id: 'pinch' },
  { id: 'to-taste' },
] as const);

export type UnitId = (typeof units)[number]['id'];

export const isUnitId = (value: unknown): value is UnitId =>
  units.some((unit) => unit.id === value);
