import { describe, it, expect } from 'vitest';
import { lowCarbRule } from '../../../../../src/lib/recipe/rules/low-carb';
import { buildRecipe, parseRecipe } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const check = (diets: string[], grams: number | null) =>
  lowCarbRule(parseRecipe(buildRecipe({ diets })), {
    slug: 'pollo-con-mole',
    snapshot: buildSnapshot({ carbohydratesPerServingGrams: grams }),
  });

describe('low-carb rule', () => {
  it('accepts the label when the source reports 10 grams', () => {
    // Arrange
    const diets = ['low-carb'];

    // Act
    const issues = check(diets, 10);

    // Assert
    expect(issues).toEqual([]);
  });

  it('rejects the label when the source reports 35 grams', () => {
    // Arrange
    const diets = ['low-carb'];

    // Act
    const issues = check(diets, 35);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['diets']);
  });

  it('rejects the label when the source has no carbohydrate value', () => {
    // Arrange
    const diets = ['low-carb'];

    // Act
    const issues = check(diets, null);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['diets']);
  });

  it('requires the label when the source supports it', () => {
    // Arrange
    const diets = ['low-fat'];

    // Act
    const issues = check(diets, 20);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['diets']);
    expect(issues[0]?.message).toContain('low-carb');
  });

  it('accepts no label when the source has more than 20 grams', () => {
    // Arrange
    const diets: string[] = [];

    // Act
    const issues = check(diets, 20.5);

    // Assert
    expect(issues).toEqual([]);
  });
});
