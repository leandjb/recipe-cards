import { describe, it, expect } from 'vitest';
import { deriveLowCarb, LOW_CARB_MAX_GRAMS } from '../../../../src/lib/recipe/low-carb';
import { buildSnapshot } from '../../../helpers/builders/snapshot';

describe('deriveLowCarb', () => {
  it('sets the threshold at 20 grams per portion', () => {
    // Arrange
    const expected = 20;

    // Act
    const threshold = LOW_CARB_MAX_GRAMS;

    // Assert
    expect(threshold).toBe(expected);
  });

  it.each([
    [10, true],
    [20, true],
    [20.5, false],
    [null, false],
  ])('derives %s grams as %s', (grams, expected) => {
    // Arrange
    const snapshot = buildSnapshot({ carbohydratesPerServingGrams: grams });

    // Act
    const lowCarb = deriveLowCarb(snapshot);

    // Assert
    expect(lowCarb).toBe(expected);
  });
});
