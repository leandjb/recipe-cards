import { describe, it, expect } from 'vitest';
import { matchesMedia } from '../../helpers/media';

describe('matchesMedia', () => {
  it('matches orientation and size terms joined by and', () => {
    // Arrange
    const condition = '(orientation: landscape) and (max-height: 500px)';

    // Act
    const results = [
      matchesMedia(condition, { width: 844, height: 390 }),
      matchesMedia(condition, { width: 1280, height: 800 }),
      matchesMedia(condition, { width: 390, height: 844 }),
    ];

    // Assert
    expect(results).toEqual([true, false, false]);
  });

  it('supports minimum and maximum widths and heights', () => {
    // Arrange
    const viewport = { width: 1024, height: 768 };

    // Act
    const results = [
      matchesMedia('(min-width: 1024px)', viewport),
      matchesMedia('(max-width: 1023px)', viewport),
      matchesMedia('(min-height: 800px)', viewport),
      matchesMedia('(orientation: portrait)', viewport),
    ];

    // Assert
    expect(results).toEqual([true, false, false, false]);
  });

  it.each(['(hover: hover)', 'screen', '(max-width: 40rem)'])(
    'rejects the unsupported condition %s',
    (condition) => {
      // Arrange
      const viewport = { width: 390, height: 844 };

      // Act
      const act = (): boolean => matchesMedia(condition, viewport);

      // Assert
      expect(act).toThrow();
    },
  );
});
