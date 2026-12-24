import { describe, expect, it } from 'vitest';
import {
  FONT_SCALE_LEVELS,
  canDecrease,
  canIncrease,
  decrease,
  increase,
  parseStoredLevel,
  toPercent,
} from '../../../../src/lib/cooking/font-scale';
import { fontScaleKey } from '../../../../src/lib/storage/keys';

describe('cooking font scale', () => {
  it('offers five levels and enforces both bounds', () => {
    // Arrange
    let level = 1;

    // Act
    for (let count = 0; count < 4; count += 1) {
      level = increase(level);
    }
    const maximum = level;
    const beyondMaximum = increase(maximum);
    const minimum = decrease(decrease(decrease(decrease(maximum))));
    const beyondMinimum = decrease(minimum);

    // Assert
    expect(FONT_SCALE_LEVELS).toEqual([1, 1.25, 1.5, 1.75, 2]);
    expect(maximum).toBe(2);
    expect(beyondMaximum).toBe(2);
    expect(minimum).toBe(1);
    expect(beyondMinimum).toBe(1);
    expect(canIncrease(1)).toBe(true);
    expect(canIncrease(2)).toBe(false);
    expect(canDecrease(1)).toBe(false);
    expect(canDecrease(2)).toBe(true);
  });

  it('parses valid, invalid and missing stored levels', () => {
    // Arrange
    const valid = '1.5';
    const invalid = '1.4';
    const missing = null;

    // Act
    const validLevel = parseStoredLevel(valid);
    const invalidLevel = parseStoredLevel(invalid);
    const missingLevel = parseStoredLevel(missing);

    // Assert
    expect(validLevel).toBe(1.5);
    expect(invalidLevel).toBe(1);
    expect(missingLevel).toBe(1);
  });

  it('converts a level to a percent and exposes the storage key', () => {
    // Arrange
    const level = 1.75;

    // Act
    const percent = toPercent(level);
    const key = fontScaleKey();

    // Assert
    expect(percent).toBe(175);
    expect(key).toBe('casa-icaco:cooking-font-scale');
  });
});
