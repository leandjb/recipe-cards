import type { Snapshot } from '../../../src/lib/recipe/snapshot';

// A complete snapshot that matches the default recipe of buildRecipe().
export function buildSnapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return {
    slug: 'pollo-con-mole',
    url: 'https://medlineplus.gov/spanish/recetas/pollo-con-mole/',
    retrievedAt: '2026-12-23',
    title: 'Pollo con mole',
    description: 'Pollo en salsa de mole.',
    author: 'H\u00e9roe de Alimentos',
    prepMinutes: 20,
    cookMinutes: 45,
    servings: 4,
    carbohydratesPerServingGrams: 10,
    ingredients: ['1 pollo entero, en presas', '2 cucharadas de cacao en polvo'],
    instructions: ['Cocine el pollo.', 'Agregue el cacao.'],
    mealTypes: ['dinner'],
    diets: [],
    imageUrl: 'https://medlineplus.gov/images/recipe_chickenmole_fb.jpg',
    photoSha256: 'a'.repeat(64),
    ...overrides,
  };
}
