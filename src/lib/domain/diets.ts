// Diets with the slug of their MedlinePlus category page. low-carb has no slug because it is derived
// from the source nutrition. Spanish labels live in the copy module.
export interface DietEntry {
  readonly id: string;
  readonly slug: string | null;
  readonly urlSlug: string;
}

export const diets = Object.freeze([
  { id: 'vegetarian', slug: 'vegetariana', urlSlug: 'vegetariana' },
  { id: 'gluten-free', slug: 'sin-gluten', urlSlug: 'sin-gluten' },
  { id: 'dairy-free', slug: 'sin-lacteos', urlSlug: 'sin-lacteos' },
  { id: 'low-fat', slug: 'bajo-en-grasa', urlSlug: 'baja-en-grasa' },
  { id: 'low-sodium', slug: 'bajo-en-sodio', urlSlug: 'baja-en-sodio' },
  { id: 'low-carb', slug: null, urlSlug: 'baja-en-carbohidratos' },
] as const satisfies readonly DietEntry[]);

export type Diet = (typeof diets)[number];
export type DietId = Diet['id'];

export const isDietId = (value: unknown): value is DietId =>
  diets.some((diet) => diet.id === value);
