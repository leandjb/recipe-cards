import { describe, it, expect } from 'vitest';
import { hygieneRule } from '../../../../../src/lib/recipe/rules/hygiene';
import { buildRecipe, parseRecipe } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

describe('hygiene rule', () => {
  it.each([
    ['L\u00e1vese las manos con agua y jab\u00f3n.'],
    ['  l\u00e1vese las manos antes de empezar.'],
  ])('rejects the hand-washing step "%s"', (text) => {
    // Arrange
    const raw = buildRecipe();
    raw.steps[0] = { ...raw.steps[0], text };

    // Act
    const issues = hygieneRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['steps.0.text']);
    expect(issues[0]?.message).toContain('food-safety');
  });

  it('accepts hand-washing advice as a food-safety note', () => {
    // Arrange
    const recipe = parseRecipe();

    // Act
    const issues = hygieneRule(recipe, context);

    // Assert
    expect(issues).toEqual([]);
  });
});
