import { describe, it, expect } from 'vitest';
import { parse } from 'yaml';
import { z } from 'zod';
import { createRecipeSchema } from '../../../../src/lib/recipe/schema';
import { validateRecipe } from '../../../../src/lib/recipe/validate';
import { buildScaffold, renderScaffold } from '../../../../src/tools/importer/scaffold';
import { buildSnapshot } from '../../../helpers/builders/snapshot';

describe('buildScaffold', () => {
  it('fills every deterministic field from the snapshot', () => {
    // Arrange
    const snapshot = buildSnapshot({ diets: ['gluten-free'], carbohydratesPerServingGrams: 35 });

    // Act
    const scaffold = buildScaffold(snapshot);

    // Assert
    expect(scaffold).toMatchObject({
      title: 'Pollo con mole',
      photo: {
        file: './photo.jpg',
        source: 'https://medlineplus.gov/images/recipe_chickenmole_fb.jpg',
        credit: 'MedlinePlus / H\u00e9roe de Alimentos',
      },
      times: { prepMinutes: 20, cookMinutes: 45 },
      mealTypes: ['dinner'],
      diets: ['gluten-free'],
      source: {
        publisher: 'MedlinePlus',
        author: 'H\u00e9roe de Alimentos',
        url: 'https://medlineplus.gov/spanish/recetas/pollo-con-mole/',
        retrievedAt: '2026-12-23',
      },
    });
  });

  it('adds the derived low-carb diet in catalog order', () => {
    // Arrange
    const snapshot = buildSnapshot({
      diets: ['vegetarian', 'low-sodium'],
      carbohydratesPerServingGrams: 12,
    });

    // Act
    const scaffold = buildScaffold(snapshot);

    // Assert
    expect(scaffold.diets).toEqual(['vegetarian', 'low-sodium', 'low-carb']);
  });

  it('leaves the judgment fields empty', () => {
    // Arrange
    const snapshot = buildSnapshot();

    // Act
    const scaffold = buildScaffold(snapshot);

    // Assert
    expect(scaffold).toMatchObject({
      summary: '',
      photo: { alt: '' },
      difficulty: null,
      flavors: [],
      methods: [],
      ingredients: [],
      steps: [],
      notes: [],
    });
  });

  it('fails validation on the judgment fields until the recipe is adapted', () => {
    // Arrange
    const snapshot = buildSnapshot();
    const raw: unknown = parse(renderScaffold(buildScaffold(snapshot)));

    // Act
    const issues = validateRecipe(raw, {
      slug: snapshot.slug,
      snapshot,
      schema: createRecipeSchema(z, z.string()),
    });

    // Assert
    expect(new Set(issues.map((issue) => issue.path))).toEqual(
      new Set(['summary', 'photo.alt', 'difficulty', 'flavors', 'methods', 'ingredients', 'steps']),
    );
  });
});
