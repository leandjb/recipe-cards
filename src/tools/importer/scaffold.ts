// Recipe scaffolds: every deterministic field pre-filled from the snapshot, every judgment
// field left empty so validation fails until the recipe is adapted.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stringify } from 'yaml';
import { diets, type DietId } from '../../lib/domain/diets.ts';
import { deriveLowCarb } from '../../lib/recipe/low-carb.ts';
import type { Snapshot } from '../../lib/recipe/snapshot.ts';

export const PHOTO_FILE = './photo.jpg';
export const RECIPE_FILE = 'recipe.yaml';

const dietOrder = (id: DietId): number => diets.findIndex((diet) => diet.id === id);

export function buildScaffold(snapshot: Snapshot) {
  const derived: DietId[] = deriveLowCarb(snapshot) ? ['low-carb'] : [];
  return {
    title: snapshot.title,
    summary: '',
    photo: {
      file: PHOTO_FILE,
      alt: '',
      source: snapshot.imageUrl,
      credit: `MedlinePlus / ${snapshot.author}`,
    },
    difficulty: null,
    flavors: [],
    times: { prepMinutes: snapshot.prepMinutes, cookMinutes: snapshot.cookMinutes },
    methods: [],
    mealTypes: [...snapshot.mealTypes],
    diets: [...new Set([...snapshot.diets, ...derived])].sort(
      (a, b) => dietOrder(a) - dietOrder(b),
    ),
    ingredients: [],
    steps: [],
    notes: [],
    source: {
      publisher: 'MedlinePlus',
      author: snapshot.author,
      url: snapshot.url,
      retrievedAt: snapshot.retrievedAt,
    },
  };
}

export type Scaffold = ReturnType<typeof buildScaffold>;

export const renderScaffold = (scaffold: Scaffold): string => stringify(scaffold, { lineWidth: 0 });

// Writes <recipesDir>/<slug>/recipe.yaml unless it exists. Returns whether it wrote the file.
export function writeScaffold(recipesDir: string, snapshot: Snapshot): boolean {
  const folder = join(recipesDir, snapshot.slug);
  const file = join(folder, RECIPE_FILE);
  if (existsSync(file)) {
    return false;
  }
  mkdirSync(folder, { recursive: true });
  writeFileSync(file, renderScaffold(buildScaffold(snapshot)), { flag: 'wx' });
  return true;
}
