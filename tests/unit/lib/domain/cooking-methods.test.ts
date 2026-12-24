import { describe, it, expect } from 'vitest';
import { cookingMethods, isCookingMethodId } from '../../../../src/lib/domain/cooking-methods';
import { isEquipmentId } from '../../../../src/lib/domain/equipment';

describe('cooking method catalog', () => {
  it('lists the twelve methods in order', () => {
    // Arrange
    const expected = [
      'no-cook',
      'boiled',
      'steamed',
      'sauteed',
      'griddled',
      'fried',
      'oven-baked',
      'air-fried',
      'grilled',
      'stewed',
      'pressure-cooked',
      'microwaved',
    ];

    // Act
    const ids = cookingMethods.map((method) => method.id);

    // Assert
    expect(ids).toEqual(expected);
    expect(Object.isFrozen(cookingMethods)).toBe(true);
  });

  it('gives every method a distinct icon name', () => {
    // Arrange
    const icons = cookingMethods.map((method) => method.icon);

    // Act
    const distinct = new Set(icons);

    // Assert
    expect(icons.every((icon) => icon.length > 0)).toBe(true);
    expect(distinct.size).toBe(cookingMethods.length);
  });

  it('references only catalog equipment', () => {
    // Arrange
    const required = cookingMethods.flatMap((method) =>
      method.equipment === null ? [] : [method.equipment],
    );

    // Act
    const unknown = required.filter((id) => !isEquipmentId(id));

    // Assert
    expect(required).toHaveLength(cookingMethods.length - 1);
    expect(unknown).toEqual([]);
  });

  it('needs no equipment for no-cook', () => {
    // Arrange
    const noCook = cookingMethods.find((method) => method.id === 'no-cook');

    // Act
    const required = noCook?.equipment;

    // Assert
    expect(required).toBeNull();
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['stewed', 'smoked', {}];

    // Act
    const valid = candidates.filter((candidate) => isCookingMethodId(candidate));

    // Assert
    expect(valid).toEqual(['stewed']);
  });
});
