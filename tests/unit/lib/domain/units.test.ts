import { describe, it, expect } from 'vitest';
import { isUnitId, units } from '../../../../src/lib/domain/units';

describe('unit catalog', () => {
  it('lists the five units in order', () => {
    // Arrange
    const expected = ['g', 'ml', 'unit', 'pinch', 'to-taste'];

    // Act
    const ids = units.map((unit) => unit.id);

    // Assert
    expect(ids).toEqual(expected);
    expect(Object.isFrozen(units)).toBe(true);
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['ml', 'cup', 1];

    // Act
    const valid = candidates.filter((candidate) => isUnitId(candidate));

    // Assert
    expect(valid).toEqual(['ml']);
  });
});
