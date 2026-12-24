import { describe, it, expect } from 'vitest';
import {
  difficultyLabelKey,
  difficultyLevels,
  isDifficultyLevel,
} from '../../../../src/lib/domain/difficulty';

describe('difficulty catalog', () => {
  it('lists the levels 1 to 5 in order', () => {
    // Arrange
    const expected = [1, 2, 3, 4, 5];

    // Act
    const levels = [...difficultyLevels];

    // Assert
    expect(levels).toEqual(expected);
    expect(Object.isFrozen(difficultyLevels)).toBe(true);
  });

  it('maps every level to its label key', () => {
    // Arrange
    const expected = ['very-easy', 'easy', 'medium', 'hard', 'very-hard'];

    // Act
    const keys = difficultyLevels.map((level) => difficultyLabelKey(level));

    // Assert
    expect(keys).toEqual(expected);
  });

  it.each([0, 6, 2.5])('throws for the out-of-range level %s', (level) => {
    // Arrange
    const outOfRange = level;

    // Act
    const act = (): string => difficultyLabelKey(outOfRange);

    // Assert
    expect(act).toThrow(String(level));
  });

  it('recognizes only the catalog levels', () => {
    // Arrange
    const candidates: unknown[] = [1, 5, 0, 6, 2.5, '3', null];

    // Act
    const valid = candidates.filter((candidate) => isDifficultyLevel(candidate));

    // Assert
    expect(valid).toEqual([1, 5]);
  });
});
