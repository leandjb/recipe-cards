// Loads recipe files and their snapshots and validates them, as the build and the tests do.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { createRecipeSchema } from '../../lib/recipe/schema.ts';
import type { Snapshot } from '../../lib/recipe/snapshot.ts';
import { validateRecipe, type Issue } from '../../lib/recipe/validate.ts';

export const DEFAULT_RECIPES_DIR = 'src/content/recipes';
export const DEFAULT_SNAPSHOTS_DIR = 'data/medlineplus';

export interface CheckOptions {
  readonly recipesDir: string;
  readonly snapshotsDir: string;
  // Slugs to check; every recipe folder when empty.
  readonly slugs: readonly string[];
}

const rootIssue = (slug: string, message: string): Issue[] => [{ slug, path: '(root)', message }];

export const listRecipeSlugs = (recipesDir: string): string[] =>
  existsSync(recipesDir)
    ? readdirSync(recipesDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : [];

export const readSnapshot = (snapshotsDir: string, slug: string): Snapshot | null => {
  const file = join(snapshotsDir, `${slug}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Snapshot) : null;
};

export function checkRecipe(slug: string, options: Omit<CheckOptions, 'slugs'>): Issue[] {
  const folder = join(options.recipesDir, slug);
  const file = join(folder, 'recipe.yaml');
  if (!existsSync(file)) {
    return rootIssue(slug, `No recipe file at ${file}`);
  }
  const snapshot = readSnapshot(options.snapshotsDir, slug);
  if (snapshot === null) {
    return rootIssue(slug, `No snapshot at ${join(options.snapshotsDir, `${slug}.json`)}`);
  }
  let raw: unknown;
  try {
    raw = parse(readFileSync(file, 'utf8'));
  } catch (error) {
    return rootIssue(slug, `Invalid YAML: ${(error as Error).message}`);
  }
  const photoFile = z
    .string()
    .refine((path) => existsSync(join(folder, path)), { error: 'The photo file does not exist' });
  return validateRecipe(raw, { slug, snapshot, schema: createRecipeSchema(z, photoFile) });
}

export function checkRecipes(options: CheckOptions): Issue[] {
  const slugs = options.slugs.length > 0 ? options.slugs : listRecipeSlugs(options.recipesDir);
  return slugs.flatMap((slug) => checkRecipe(slug, options));
}

export const formatIssue = ({ slug, path, message }: Issue): string =>
  `${slug} ${path}: ${message}`;
