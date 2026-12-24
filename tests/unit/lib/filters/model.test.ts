import { describe, expect, it } from 'vitest';
import { buildRecipe } from '../../../helpers/builders/recipe';
import { equipmentOptions } from '../../../../src/lib/filters/equipment';
import { matches } from '../../../../src/lib/filters/match';
import { buildFilterIndex } from '../../../../src/lib/filters/index';

describe('equipment filter options', () => {
  it('uses base equipment and one swapped set per alternative', () => {
    // Arrange
    const methods = ['sauteed', 'oven-baked'] as const;
    const alternatives = [
      {
        replaces: 'oven-baked',
        method: 'air-fried',
        text: 'Use the air fryer.',
      },
    ] as const;

    // Act
    const result = equipmentOptions(methods, alternatives);
    const noCook = equipmentOptions(['no-cook'], []);

    // Assert
    expect(result).toEqual([
      ['stove', 'oven'],
      ['stove', 'air-fryer'],
    ]);
    expect(noCook).toEqual([[]]);
  });
});

describe('filter matching', () => {
  it('uses OR within groups, AND across groups and subset equipment', () => {
    // Arrange
    const entry = {
      slug: 'recipe',
      mealTypes: ['lunch', 'dinner'],
      diets: ['gluten-free'],
      mainFlavors: ['salty', 'umami'],
      difficulty: 3,
      equipmentOptions: [['stove', 'air-fryer']],
    };

    // Act
    const mealDietMatch = matches(entry, {
      mealTypes: ['dinner'],
      diets: ['gluten-free'],
      mainFlavors: [],
      equipment: [],
      difficulty: [],
    });
    const emptyMatch = matches(entry, {
      mealTypes: [],
      diets: [],
      mainFlavors: [],
      equipment: [],
      difficulty: [],
    });
    const airFryerMatch = matches(entry, {
      mealTypes: [],
      diets: [],
      mainFlavors: [],
      equipment: ['stove', 'air-fryer'],
      difficulty: [],
    });
    const microwaveMiss = matches(entry, {
      mealTypes: [],
      diets: [],
      mainFlavors: [],
      equipment: ['microwave'],
      difficulty: [],
    });

    // Assert
    expect(mealDietMatch).toBe(true);
    expect(emptyMatch).toBe(true);
    expect(airFryerMatch).toBe(true);
    expect(microwaveMiss).toBe(false);
  });
});

describe('filter index', () => {
  it('builds one compact entry per recipe', () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const result = buildFilterIndex([recipe]);

    // Assert
    expect(result).toEqual([
      {
        slug: 'pollo-con-mole',
        mealTypes: ['dinner'],
        diets: ['low-carb'],
        mainFlavors: ['salty', 'umami', 'spicy', 'bitter'],
        difficulty: 3,
        equipmentOptions: [['stove'], ['stove', 'pressure-cooker']],
      },
    ]);
  });
});
