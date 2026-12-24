import { describe, it, expect } from 'vitest';
import { sanityRule } from '../../../../../src/lib/recipe/rules/sanity';
import { buildRecipe, parseRecipe, type RecipeFixture } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

const withSalt = (
  name: string,
  unit: string,
  quantity: number,
  household = 'media cucharadita',
): RecipeFixture => {
  const raw = buildRecipe();
  raw.ingredients[2] = { id: 'sal', name, unit, quantity, household };
  return raw;
};

describe('sanity rule', () => {
  it('rejects 5 grams of salt', () => {
    // Arrange
    const raw = withSalt('sal', 'g', 5);

    // Act
    const issues = sanityRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['ingredients.2.quantity']);
  });

  it('accepts 2.5 grams of salt and applies the word rule to sal marina only', () => {
    // Arrange
    const limit = withSalt('sal', 'g', 2.5);
    const seaSalt = withSalt('Sal marina', 'g', 3);
    const sauce = withSalt('salsa de tomate', 'g', 30);

    // Act
    const results = [limit, seaSalt, sauce].map((raw) => sanityRule(parseRecipe(raw), context));

    // Assert
    expect(results.map((issues) => issues.length)).toEqual([0, 1, 0]);
  });

  it('ignores salt measured in other units', () => {
    // Arrange
    const raw = withSalt('sal', 'ml', 5);

    // Act
    const issues = sanityRule(parseRecipe(raw), context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('rejects more than 1000 grams or milliliters of one ingredient', () => {
    // Arrange
    const recipe = parseRecipe();
    const oversized = {
      ...recipe,
      ingredients: recipe.ingredients.map((item, index) =>
        index === 0 ? { ...item, quantity: 1200 } : item,
      ),
    };

    // Act
    const issues = sanityRule(oversized, context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['ingredients.0.quantity']);
  });
});
