import { describe, it, expect } from 'vitest';
import { celsiusRule } from '../../../../../src/lib/recipe/rules/celsius';
import { buildRecipe, parseRecipe } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

describe('celsius rule', () => {
  it.each([
    ['Precaliente el horno a 350 \u00b0F.'],
    ['Precaliente el horno a 350\u00b0F.'],
    ['Precaliente el horno a 350 \u00baF.'],
    ['Precaliente el horno a 350 grados Fahrenheit.'],
  ])('rejects the step "%s"', (text) => {
    // Arrange
    const raw = buildRecipe();
    raw.steps[1] = { ...raw.steps[1], text };

    // Act
    const issues = celsiusRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['steps.1.text']);
  });

  it('rejects Fahrenheit in a note', () => {
    // Arrange
    const raw = buildRecipe();
    raw.notes[0] = { type: 'food-safety', text: 'Cocine el pollo hasta 165 \u00b0F.' };

    // Act
    const issues = celsiusRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['notes.0.text']);
  });

  it('accepts Celsius temperatures', () => {
    // Arrange
    const recipe = parseRecipe();

    // Act
    const issues = celsiusRule(recipe, context);

    // Assert
    expect(issues).toEqual([]);
  });
});
