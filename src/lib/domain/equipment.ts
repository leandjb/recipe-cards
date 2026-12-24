// Kitchen equipment that cooking methods can require.
export const equipment = Object.freeze([
  { id: 'stove', urlSlug: 'estufa' },
  { id: 'oven', urlSlug: 'horno' },
  { id: 'air-fryer', urlSlug: 'freidora-de-aire' },
  { id: 'grill', urlSlug: 'parrilla' },
  { id: 'pressure-cooker', urlSlug: 'olla-a-presion' },
  { id: 'microwave', urlSlug: 'microondas' },
] as const);

export type EquipmentId = (typeof equipment)[number]['id'];

export const isEquipmentId = (value: unknown): value is EquipmentId =>
  equipment.some((item) => item.id === value);
