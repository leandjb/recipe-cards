// Content collections. Recipes live at src/content/recipes/<slug>/recipe.yaml; RECIPES_DIR
// overrides the folder for the build-failure integration test only.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { createRecipeSchema } from './lib/recipe/schema';

const recipes = defineCollection({
  loader: glob({
    pattern: '*/recipe.yaml',
    base: process.env['RECIPES_DIR'] ?? './src/content/recipes',
    // The id is the folder name, which is the slug of the source page.
    generateId: ({ entry }) => entry.split('/')[0] ?? entry,
  }),
  schema: ({ image }) => createRecipeSchema(z, image()),
});

export const collections = { recipes };
