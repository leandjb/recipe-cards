import { describe, it, expect } from 'vitest';
import { equipment, isEquipmentId } from '../../../../src/lib/domain/equipment';

describe('equipment catalog', () => {
  it('lists the six equipment items in order', () => {
    // Arrange
    const expected = ['stove', 'oven', 'air-fryer', 'grill', 'pressure-cooker', 'microwave'];

    // Act
    const ids = equipment.map((item) => item.id);

    // Assert
    expect(ids).toEqual(expected);
    expect(Object.isFrozen(equipment)).toBe(true);
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['oven', 'blender', undefined];

    // Act
    const valid = candidates.filter((candidate) => isEquipmentId(candidate));

    // Assert
    expect(valid).toEqual(['oven']);
  });
});
