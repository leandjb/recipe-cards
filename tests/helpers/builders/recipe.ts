import { z } from 'zod';
import { createRecipeSchema, type Recipe } from '../../../src/lib/recipe/schema';

// Raw recipe input as read from recipe.yaml. Nested fields are permissive, because tests also
// build invalid recipes.
interface NoteFixture {
  type?: string;
  text?: string;
}

interface IngredientFixture {
  id?: string;
  quantity?: number | undefined;
  unit?: string;
  name?: string;
  preparation?: string;
  household?: string | undefined;
}

interface StepFixture {
  text?: string;
  minutes?: number;
  uses?: string[];
  note?: NoteFixture;
}

interface AlternativeFixture {
  replaces?: string;
  method?: string;
  minutes?: number;
  text?: string;
}

export interface RecipeFixture {
  title: string;
  summary: string;
  photo: { file: string; alt: string; source: string; credit: string };
  difficulty: number;
  flavors: string[];
  times: { prepMinutes: number; cookMinutes: number };
  methods: string[];
  alternatives: AlternativeFixture[];
  mealTypes: string[];
  diets: string[];
  origin: { country: string; region: string; city?: string; wikipedia: string };
  ingredients: IngredientFixture[];
  steps: StepFixture[];
  notes: NoteFixture[];
  source: { publisher: string; author: string; url: string; retrievedAt: string | Date };
}

// A complete, valid recipe as parsed from recipe.yaml. Each call returns a fresh object, so tests
// may mutate nested fields. Accented letters are unicode escapes so this file stays ASCII.
const defaultRecipe = (): RecipeFixture => ({
  title: 'Pollo con mole',
  summary: 'Pollo tierno en una salsa espesa de chile y cacao, sin az\u00facar a\u00f1adida.',
  photo: {
    file: './photo.jpg',
    alt: 'Presas de pollo ba\u00f1adas en salsa de mole oscura, servidas en un plato hondo.',
    source: 'https://medlineplus.gov/images/recipe_chickenmole_fb.jpg',
    credit: 'MedlinePlus / H\u00e9roe de Alimentos',
  },
  difficulty: 3,
  flavors: ['salty', 'umami', 'spicy', 'bitter', 'smoky'],
  times: { prepMinutes: 20, cookMinutes: 45 },
  methods: ['boiled', 'stewed'],
  alternatives: [
    {
      replaces: 'boiled',
      method: 'pressure-cooked',
      minutes: 15,
      text: 'Cocine el pollo en olla a presi\u00f3n 15 minutos despu\u00e9s de que empiece a pitar.',
    },
  ],
  mealTypes: ['dinner'],
  diets: ['low-carb'],
  origin: {
    country: 'M\u00e9xico',
    region: 'Puebla',
    wikipedia: 'https://es.wikipedia.org/wiki/Estado_de_Puebla',
  },
  ingredients: [
    {
      id: 'pollo',
      quantity: 250,
      unit: 'g',
      name: 'presas de pollo sin piel',
      household: '2 presas medianas',
    },
    {
      id: 'cacao',
      quantity: 3,
      unit: 'g',
      name: 'cacao en polvo sin az\u00facar',
      household: 'media cucharadita',
    },
    { id: 'sal', unit: 'pinch', name: 'sal' },
  ],
  steps: [
    {
      text: 'Ponga el pollo en una olla con agua y coc\u00ednelo a fuego bajo.',
      minutes: 30,
      uses: ['pollo', 'sal'],
      note: {
        type: 'food-safety',
        text: 'El pollo est\u00e1 listo cuando por dentro llega a 74 \u00b0C.',
      },
    },
    {
      text: 'Agregue el cacao y revuelva hasta que la salsa espese.',
      minutes: 15,
      uses: ['cacao'],
    },
  ],
  notes: [
    {
      type: 'food-safety',
      text: 'L\u00e1vese las manos antes y despu\u00e9s de tocar el pollo crudo.',
    },
    { type: 'storage', text: 'Guarde las sobras en la nevera antes de dos horas.' },
  ],
  source: {
    publisher: 'MedlinePlus',
    author: 'H\u00e9roe de Alimentos',
    url: 'https://medlineplus.gov/spanish/recetas/pollo-con-mole/',
    retrievedAt: '2026-12-23',
  },
});

export function buildRecipe(overrides: Record<string, unknown> = {}): RecipeFixture {
  return { ...defaultRecipe(), ...overrides };
}

const parsingSchema = createRecipeSchema(z, z.string());

// The default recipe after schema parsing, typed for content rule tests. Pass a mutated
// buildRecipe() result to test one field.
export const parseRecipe = (
  recipe: RecipeFixture | Record<string, unknown> = buildRecipe(),
): Recipe => parsingSchema.parse(recipe);
