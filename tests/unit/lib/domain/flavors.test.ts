import { describe, it, expect } from 'vitest';
import {
  flavors,
  isBasicTaste,
  isFlavorId,
  mainFlavorIds,
} from '../../../../src/lib/domain/flavors';

describe('flavor catalog', () => {
  it('lists the seventeen flavor ids in three groups', () => {
    // Arrange
    const expected = {
      'basic-tastes': ['sweet', 'salty', 'sour', 'bitter', 'umami'],
      'chemical-sensations': ['spicy', 'cooling', 'astringent'],
      aromas: [
        'smoky',
        'citrusy',
        'herbal',
        'spiced',
        'toasted',
        'earthy',
        'dairy',
        'fruity',
        'floral',
      ],
    };

    // Act
    const groups = Object.fromEntries(
      Object.keys(expected).map((group) => [
        group,
        flavors.filter((flavor) => flavor.group === group).map((flavor) => flavor.id),
      ]),
    );

    // Assert
    expect(flavors).toHaveLength(17);
    expect(groups).toEqual(expected);
    expect(Object.isFrozen(flavors)).toBe(true);
  });

  it('offers exactly the five basic tastes and spicy as main flavors', () => {
    // Arrange
    const expected = ['sweet', 'salty', 'sour', 'bitter', 'umami', 'spicy'];

    // Act
    const main = mainFlavorIds;

    // Assert
    expect(main).toEqual(expected);
  });

  it('treats only the five basic tastes as basic', () => {
    // Arrange
    const candidates = ['sweet', 'umami', 'spicy', 'smoky', 'herbal'];

    // Act
    const basic = candidates.filter((id) => isBasicTaste(id));

    // Assert
    expect(basic).toEqual(['sweet', 'umami']);
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['floral', 'kokumi', 7];

    // Act
    const valid = candidates.filter((candidate) => isFlavorId(candidate));

    // Assert
    expect(valid).toEqual(['floral']);
  });
});
