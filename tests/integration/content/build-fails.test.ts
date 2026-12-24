import { afterEach, describe, it, expect } from 'vitest';
import { buildSite, removeSiteBuilds } from '../../helpers/build';

afterEach(() => {
  removeSiteBuilds();
});

describe('site build with recipe content', () => {
  it('succeeds with the valid fixture', { timeout: 180_000 }, () => {
    // Arrange
    const recipesDir = './tests/fixtures/recipes/valid';

    // Act
    const result = buildSite({ recipesDir, ownCache: true });

    // Assert
    expect(result.status, result.output).toBe(0);
  });

  it(
    'fails with an invalid recipe and reports the slug and the field path',
    { timeout: 180_000 },
    () => {
      // Arrange
      const recipesDir = './tests/fixtures/recipes/invalid';

      // Act
      const result = buildSite({ recipesDir, ownCache: true });

      // Assert
      expect(result.status).not.toBe(0);
      expect(result.output).toMatch(
        /recipes → pollo-con-mole data does not match collection schema/,
      );
      expect(result.output).toMatch(/^\s*difficulty: /m);
    },
  );
});
