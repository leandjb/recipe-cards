// Meal types with the slug of their MedlinePlus category page. Spanish labels live in the copy module.
export const mealTypes = Object.freeze([
  { id: 'breakfast', slug: 'desayuno', urlSlug: 'desayuno' },
  { id: 'lunch', slug: 'almuerzo', urlSlug: 'almuerzo' },
  { id: 'dinner', slug: 'cena', urlSlug: 'cena' },
  { id: 'snack', slug: 'bocadillos', urlSlug: 'refrigerio' },
  { id: 'side', slug: 'acompanamientos', urlSlug: 'acompanamiento' },
  { id: 'salad', slug: 'ensaladas', urlSlug: 'ensalada' },
  { id: 'soup', slug: 'sopas', urlSlug: 'sopa' },
  { id: 'dessert', slug: 'postres', urlSlug: 'postre' },
  { id: 'drink', slug: 'bebidas', urlSlug: 'bebida' },
  { id: 'bread', slug: 'pan', urlSlug: 'pan' },
  { id: 'sauce', slug: 'salsas-y-aderezos', urlSlug: 'salsa' },
] as const);

export type MealType = (typeof mealTypes)[number];
export type MealTypeId = MealType['id'];

export const isMealTypeId = (value: unknown): value is MealTypeId =>
  mealTypes.some((mealType) => mealType.id === value);
