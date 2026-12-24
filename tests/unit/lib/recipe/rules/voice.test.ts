import { describe, it, expect } from 'vitest';
import { voiceRule } from '../../../../../src/lib/recipe/rules/voice';
import { buildRecipe, parseRecipe, type RecipeFixture } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

describe('voice rule', () => {
  it('accepts the default recipe', () => {
    // Arrange
    const recipe = parseRecipe();

    // Act
    const issues = voiceRule(recipe, context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('reports an informal step with the slug, the field path and the match', () => {
    // Arrange
    const raw = buildRecipe();
    raw.steps[0] = { ...raw.steps[0], text: 'Si quieres, agrega sal.' };

    // Act
    const issues = voiceRule(parseRecipe(raw), context);

    // Assert
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ slug: 'pollo-con-mole', path: 'steps.0.text' });
    expect(issues[0]?.message).toContain('quieres');
  });

  it('suggests the Colombian word for a non-Colombian ingredient name', () => {
    // Arrange
    const raw = buildRecipe();
    raw.ingredients[0] = { ...raw.ingredients[0], name: 'calabacita' };

    // Act
    const issues = voiceRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['ingredients.0.name']);
    expect(issues[0]?.message).toContain('calabac\u00edn');
  });

  it.each([
    ['title', (raw: RecipeFixture) => (raw.title = 'Wow, pollo')],
    ['summary', (raw: RecipeFixture) => (raw.summary = 'Si quieres, pollo.')],
    ['photo.alt', (raw: RecipeFixture) => (raw.photo.alt = 'Pollo con elote en salsa.')],
    [
      'ingredients.0.preparation',
      (raw: RecipeFixture) =>
        (raw.ingredients[0] = { ...raw.ingredients[0], preparation: 'como t\u00fa quieras' }),
    ],
    [
      'ingredients.0.household',
      (raw: RecipeFixture) =>
        (raw.ingredients[0] = { ...raw.ingredients[0], household: 'lo que tienes' }),
    ],
    [
      'steps.0.note.text',
      (raw: RecipeFixture) =>
        (raw.steps[0] = {
          ...raw.steps[0],
          note: { type: 'important', text: 'Ojo, tienes que mirar.' },
        }),
    ],
    [
      'alternatives.0.text',
      (raw: RecipeFixture) =>
        (raw.alternatives[0] = {
          ...raw.alternatives[0],
          text: 'Si puedes, use olla a presi\u00f3n.',
        }),
    ],
    [
      'notes.1.text',
      (raw: RecipeFixture) =>
        (raw.notes[1] = { type: 'storage', text: 'Guarda las sobras si quieres.' }),
    ],
  ])('checks the text at %s', (path, mutate) => {
    // Arrange
    const raw = buildRecipe();
    mutate(raw);

    // Act
    const issues = voiceRule(parseRecipe(raw), context);

    // Assert
    expect(issues.length).toBeGreaterThan(0);
    expect(new Set(issues.map((issue) => issue.path))).toEqual(new Set([path]));
  });
});
