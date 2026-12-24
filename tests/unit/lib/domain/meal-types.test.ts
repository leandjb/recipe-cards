import { describe, it, expect } from 'vitest';
import { isMealTypeId, mealTypes } from '../../../../src/lib/domain/meal-types';

describe('meal type catalog', () => {
  it('lists the eleven meal types with their MedlinePlus category slugs', () => {
    // Arrange
    const expected = [
      ['breakfast', 'desayuno'],
      ['lunch', 'almuerzo'],
      ['dinner', 'cena'],
      ['snack', 'bocadillos'],
      ['side', 'acompanamientos'],
      ['salad', 'ensaladas'],
      ['soup', 'sopas'],
      ['dessert', 'postres'],
      ['drink', 'bebidas'],
      ['bread', 'pan'],
      ['sauce', 'salsas-y-aderezos'],
    ];

    // Act
    const pairs = mealTypes.map((mealType) => [mealType.id, mealType.slug]);

    // Assert
    expect(pairs).toEqual(expected);
    expect(Object.isFrozen(mealTypes)).toBe(true);
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['snack', 'brunch', {}];

    // Act
    const valid = candidates.filter((candidate) => isMealTypeId(candidate));

    // Assert
    expect(valid).toEqual(['snack']);
  });
});
