import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { createRecipeSchema } from '../../../../src/lib/recipe/schema';
import { validateRecipe, type Issue } from '../../../../src/lib/recipe/validate';
import { buildRecipe, type RecipeFixture } from '../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../helpers/builders/snapshot';

const SLUG = 'pollo-con-mole';
const schema = createRecipeSchema(z, z.string());

const validate = (recipe: unknown, photoFile = schema): Issue[] =>
  validateRecipe(recipe, { slug: SLUG, snapshot: buildSnapshot(), schema: photoFile });

const paths = (issues: readonly Issue[]): string[] => issues.map((issue) => issue.path);

const withIngredient = (index: number, changes: Record<string, unknown>): RecipeFixture => {
  const recipe = buildRecipe();
  const ingredients = recipe.ingredients.map((item) => ({ ...item }));
  ingredients[index] = { ...ingredients[index], ...changes };
  return buildRecipe({ ingredients });
};

describe('validateRecipe', () => {
  it('accepts the default built recipe', () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toEqual([]);
  });

  it('reports the slug, the field path and a message for each issue', () => {
    // Arrange
    const recipe = buildRecipe({ difficulty: 7 });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ slug: SLUG, path: 'difficulty' });
    expect(issues[0]?.message.length).toBeGreaterThan(0);
  });
});

describe('description fields', () => {
  it('rejects a missing photo alternative text', () => {
    // Arrange
    const photo: Record<string, unknown> = { ...buildRecipe().photo };
    delete photo['alt'];

    // Act
    const issues = validate(buildRecipe({ photo }));

    // Assert
    expect(paths(issues)).toEqual(['photo.alt']);
  });

  it.each([
    ['title', { title: 'Po' }],
    ['title', { title: 'P'.repeat(81) }],
    ['summary', { summary: '' }],
    ['summary', { summary: 'S'.repeat(201) }],
  ])('rejects an out-of-range %s', (path, overrides) => {
    // Arrange
    const recipe = buildRecipe(overrides);

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual([path]);
  });

  it.each([
    ['photo.alt', { alt: 'Pollo' }],
    ['photo.alt', { alt: 'A'.repeat(151) }],
    ['photo.source', { source: 'http://medlineplus.gov/images/recipe_chickenmole_fb.jpg' }],
    ['photo.credit', { credit: '' }],
  ])('rejects an invalid %s', (path, changes) => {
    // Arrange
    const recipe = buildRecipe();
    const photo = { ...recipe.photo, ...changes };

    // Act
    const issues = validate(buildRecipe({ photo }));

    // Assert
    expect(paths(issues)).toEqual([path]);
  });

  it('applies the injected photo file schema', () => {
    // Arrange
    const missingFile = createRecipeSchema(
      z,
      z.string().refine(() => false, { error: 'photo file not found' }),
    );

    // Act
    const issues = validate(buildRecipe(), missingFile);

    // Assert
    expect(issues).toEqual([{ slug: SLUG, path: 'photo.file', message: 'photo file not found' }]);
  });
});

describe('classification fields', () => {
  it.each([[0], [6], [2.5]])('rejects difficulty %s', (difficulty) => {
    // Arrange
    const recipe = buildRecipe({ difficulty });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['difficulty']);
  });

  it('requires at least one basic taste among the flavors', () => {
    // Arrange
    const recipe = buildRecipe({ flavors: ['smoky', 'herbal'] });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['flavors']);
    expect(issues[0]?.message).toMatch(/basic taste/);
  });

  it('names an unknown cooking method', () => {
    // Arrange
    const recipe = buildRecipe({ methods: ['sous-vide'], alternatives: [] });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['methods.0']);
    expect(issues[0]?.message).toContain('sous-vide');
  });

  it.each([
    ['flavors.1', { flavors: ['salty', 'kokumi'] }, 'kokumi'],
    ['mealTypes.0', { mealTypes: ['brunch'] }, 'brunch'],
    ['diets.1', { diets: ['low-carb', 'keto'] }, 'keto'],
  ])('names the unknown id at %s', (path, overrides, id) => {
    // Arrange
    const recipe = buildRecipe(overrides);

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual([path]);
    expect(issues[0]?.message).toContain(id);
  });

  it.each([
    ['flavors', { flavors: [] }],
    ['methods', { methods: [], alternatives: [] }],
    ['mealTypes', { mealTypes: [] }],
  ])('rejects an empty %s list', (path, overrides) => {
    // Arrange
    const recipe = buildRecipe(overrides);

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual([path]);
  });

  it.each([
    ['flavors', { flavors: ['salty', 'salty'] }, 'salty'],
    ['methods', { methods: ['boiled', 'stewed', 'stewed'] }, 'stewed'],
    ['mealTypes', { mealTypes: ['dinner', 'dinner'] }, 'dinner'],
    ['diets', { diets: ['low-carb', 'low-carb'] }, 'low-carb'],
  ])('rejects a repeated id in %s', (path, overrides, id) => {
    // Arrange
    const recipe = buildRecipe(overrides);

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual([path]);
    expect(issues[0]?.message).toContain(id);
  });

  it('accepts an empty diets list', () => {
    // Arrange
    const recipe = buildRecipe({ diets: [] });
    const snapshot = buildSnapshot({ carbohydratesPerServingGrams: 35 });

    // Act
    const issues = validateRecipe(recipe, { slug: SLUG, snapshot, schema });

    // Assert
    expect(issues).toEqual([]);
  });
});

describe('times', () => {
  it('rejects a recipe with no time at all', () => {
    // Arrange
    const recipe = buildRecipe({ times: { prepMinutes: 0, cookMinutes: 0 } });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['times']);
  });

  it.each([
    ['times.prepMinutes', { prepMinutes: 601, cookMinutes: 0 }],
    ['times.cookMinutes', { prepMinutes: 10, cookMinutes: -1 }],
    ['times.cookMinutes', { prepMinutes: 10, cookMinutes: 1.5 }],
  ])('rejects an out-of-range value at %s', (path, times) => {
    // Arrange
    const recipe = buildRecipe({ times });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual([path]);
  });
});

describe('single-portion ingredients', () => {
  it('rejects a servings field', () => {
    // Arrange
    const recipe = buildRecipe({ servings: 4 });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toHaveLength(1);
    expect(issues[0]?.message).toContain('servings');
  });

  it('names a duplicated ingredient id', () => {
    // Arrange
    const recipe = withIngredient(1, { id: 'pollo' });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toContain('ingredients.1.id');
    expect(issues.find((issue) => issue.path === 'ingredients.1.id')?.message).toContain('pollo');
  });

  it.each([['Tomate'], ['tomate_rojo'], ['-tomate']])('rejects the non-kebab id %s', (id) => {
    // Arrange
    const recipe = withIngredient(2, { id });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.2.id']);
  });

  it('rejects an unknown unit', () => {
    // Arrange
    const recipe = withIngredient(0, { unit: 'cup' });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.0.unit']);
    expect(issues[0]?.message).toContain('cup');
  });

  it('rejects an empty ingredient name', () => {
    // Arrange
    const recipe = withIngredient(0, { name: '' });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.0.name']);
  });
});

describe('units and household measures', () => {
  it('requires a household measure for grams', () => {
    // Arrange
    const recipe = withIngredient(0, { household: undefined });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.0.household']);
  });

  it('forbids a quantity for a pinch', () => {
    // Arrange
    const recipe = withIngredient(2, { quantity: 1 });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.2.quantity']);
  });

  it.each([
    ['g', 0.5],
    ['g', 9.5],
    ['ml', 10],
    ['ml', 1000],
  ])('accepts %s quantity %s', (unit, quantity) => {
    // Arrange
    const recipe = withIngredient(0, { unit, quantity });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toEqual([]);
  });

  it.each([
    ['g', undefined],
    ['g', 0],
    ['g', 7.3],
    ['ml', 12.5],
    ['ml', 1001],
  ])('rejects %s quantity %s', (unit, quantity) => {
    // Arrange
    const recipe = withIngredient(0, { unit, quantity });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.0.quantity']);
  });

  it.each([[0.25], [1], [2.75]])('accepts unit quantity %s without household', (quantity) => {
    // Arrange
    const recipe = withIngredient(0, { unit: 'unit', quantity, household: undefined });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toEqual([]);
  });

  it.each([[undefined], [0], [0.3]])('rejects unit quantity %s', (quantity) => {
    // Arrange
    const recipe = withIngredient(0, { unit: 'unit', quantity });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['ingredients.0.quantity']);
  });

  it('forbids a quantity for to-taste and allows its household measure', () => {
    // Arrange
    const allowed = withIngredient(2, { unit: 'to-taste', household: 'una pizca' });
    const forbidden = withIngredient(2, { unit: 'to-taste', quantity: 2 });

    // Act
    const allowedIssues = validate(allowed);
    const forbiddenIssues = validate(forbidden);

    // Assert
    expect(allowedIssues).toEqual([]);
    expect(paths(forbiddenIssues)).toEqual(['ingredients.2.quantity']);
  });
});

describe('steps', () => {
  it('requires at least one step', () => {
    // Arrange
    const recipe = buildRecipe({ steps: [] });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toContain('steps');
  });

  it.each([
    ['steps.0.text', { text: 'T'.repeat(301) }],
    ['steps.0.text', { text: '' }],
    ['steps.0.minutes', { minutes: 0 }],
    ['steps.0.minutes', { minutes: 241 }],
    ['steps.0.minutes', { minutes: 2.5 }],
  ])('rejects an invalid value at %s', (path, changes) => {
    // Arrange
    const recipe = buildRecipe();
    const steps = recipe.steps.map((step, index) => (index === 0 ? { ...step, ...changes } : step));

    // Act
    const issues = validate(buildRecipe({ steps }));

    // Assert
    expect(paths(issues)).toEqual([path]);
  });

  it('names an unknown ingredient reference', () => {
    // Arrange
    const recipe = buildRecipe();
    const steps = recipe.steps.map((step, index) =>
      index === 0 ? { ...step, uses: [...(step.uses ?? []), 'cebolla'] } : step,
    );

    // Act
    const issues = validate(buildRecipe({ steps }));

    // Assert
    expect(paths(issues)).toEqual(['steps.0.uses']);
    expect(issues[0]?.message).toContain('cebolla');
  });

  it('names an ingredient that no step uses', () => {
    // Arrange
    const recipe = buildRecipe();
    const steps = recipe.steps.map((step, index) =>
      index === 1 ? { text: step.text, minutes: step.minutes } : step,
    );

    // Act
    const issues = validate(buildRecipe({ steps }));

    // Assert
    expect(paths(issues)).toEqual(['ingredients.1.id']);
    expect(issues[0]?.message).toContain('cacao');
  });
});

describe('typed notes', () => {
  it('names an unknown general note type', () => {
    // Arrange
    const recipe = buildRecipe({ notes: [{ type: 'tip', text: 'Use cacao amargo.' }] });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['notes.0.type']);
    expect(issues[0]?.message).toContain('tip');
  });

  it('names an unknown step note type', () => {
    // Arrange
    const recipe = buildRecipe();
    const steps = recipe.steps.map((step, index) =>
      index === 0 ? { ...step, note: { type: 'warning', text: 'Cuidado.' } } : step,
    );

    // Act
    const issues = validate(buildRecipe({ steps }));

    // Assert
    expect(paths(issues)).toEqual(['steps.0.note.type']);
    expect(issues[0]?.message).toContain('warning');
  });

  it('rejects a note text longer than 300 characters', () => {
    // Arrange
    const recipe = buildRecipe({ notes: [{ type: 'storage', text: 'N'.repeat(301) }] });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['notes.0.text']);
  });
});

describe('alternative methods', () => {
  it('accepts an air fryer alternative to the oven', () => {
    // Arrange
    const recipe = buildRecipe({
      methods: ['oven-baked'],
      alternatives: [
        {
          replaces: 'oven-baked',
          method: 'air-fried',
          minutes: 12,
          text: 'Cocine el pollo en la freidora de aire.',
        },
      ],
    });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toEqual([]);
  });

  it('rejects an alternative that replaces an unused method', () => {
    // Arrange
    const recipe = buildRecipe({
      alternatives: [{ replaces: 'fried', method: 'air-fried', text: 'Use la freidora de aire.' }],
    });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['alternatives.0.replaces']);
  });

  it('rejects an alternative method the recipe already uses', () => {
    // Arrange
    const recipe = buildRecipe({
      alternatives: [{ replaces: 'boiled', method: 'stewed', text: 'Guise el pollo.' }],
    });

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['alternatives.0.method']);
  });

  it('accepts a recipe without alternatives', () => {
    // Arrange
    const recipe: Record<string, unknown> = { ...buildRecipe() };
    delete recipe['alternatives'];

    // Act
    const issues = validate(recipe);

    // Assert
    expect(issues).toEqual([]);
  });
});

describe('optional origin', () => {
  it('rejects a Wikipedia link in another language', () => {
    // Arrange
    const recipe = buildRecipe();
    const origin = { ...recipe.origin, wikipedia: 'https://en.wikipedia.org/wiki/Puebla' };

    // Act
    const issues = validate(buildRecipe({ origin }));

    // Assert
    expect(paths(issues)).toEqual(['origin.wikipedia']);
  });

  it('accepts a recipe without origin and an origin with a city', () => {
    // Arrange
    const { origin, ...withoutOrigin } = buildRecipe();
    const withCity = buildRecipe({ origin: { ...origin, city: 'Puebla' } });

    // Act
    const withoutIssues = validate(withoutOrigin);
    const cityIssues = validate(withCity);

    // Assert
    expect(withoutIssues).toEqual([]);
    expect(cityIssues).toEqual([]);
  });
});

describe('source attribution', () => {
  it.each([
    ['source.url', { url: 'https://example.com/recetas/pollo-con-mole/' }],
    ['source.url', { url: 'https://medlineplus.gov/recipes/chicken-mole/' }],
    ['source.publisher', { publisher: 'Food Hero' }],
    ['source.author', { author: '' }],
    ['source.retrievedAt', { retrievedAt: '23/12/2026' }],
  ])('rejects an invalid %s', (path, changes) => {
    // Arrange
    const recipe = buildRecipe();
    const source = { ...recipe.source, ...changes };

    // Act
    const issues = validate(buildRecipe({ source }));

    // Assert
    expect(paths(issues)).toEqual([path]);
  });

  it('accepts a retrieval date that YAML parsed as a date', () => {
    // Arrange
    const recipe = buildRecipe();
    const source = { ...recipe.source, retrievedAt: new Date('2026-12-23T00:00:00Z') };

    // Act
    const issues = validate(buildRecipe({ source }));

    // Assert
    expect(issues).toEqual([]);
  });
});

describe('content rules in validateRecipe', () => {
  it('runs the content rules after a successful schema parse', () => {
    // Arrange
    const recipe = buildRecipe();
    recipe.steps[1] = { ...recipe.steps[1], text: 'Hornee a 350 \u00b0F.' };

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['steps.1.text']);
  });

  it('checks the derived low-carb label against the snapshot', () => {
    // Arrange
    const snapshot = buildSnapshot({ carbohydratesPerServingGrams: 35 });

    // Act
    const issues = validateRecipe(buildRecipe(), { slug: SLUG, snapshot, schema });

    // Assert
    expect(paths(issues)).toEqual(['diets']);
  });

  it('skips the content rules when the schema fails', () => {
    // Arrange
    const recipe = buildRecipe({ difficulty: 9 });
    recipe.steps[1] = { ...recipe.steps[1], text: 'Hornee a 350 \u00b0F.' };

    // Act
    const issues = validate(recipe);

    // Assert
    expect(paths(issues)).toEqual(['difficulty']);
  });
});
