import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, it, expect } from 'vitest';
import { buildSite, removeSiteBuilds } from '../../helpers/build';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const WARNING_LINE = /\[(WARN|ERROR)\]/;
const FIXTURE_RECIPES = './tests/fixtures/recipes/valid';

afterEach(() => {
  removeSiteBuilds();
});

describe('production build after a fixture build', () => {
  it('exits with status 0', { timeout: 180_000 }, () => {
    // Arrange
    buildSite({ recipesDir: FIXTURE_RECIPES, ownCache: true });

    // Act
    const result = buildSite({ ownCache: false });

    // Assert
    expect(result.status, result.output).toBe(0);
  });

  it('prints no Astro warning or error line', { timeout: 180_000 }, () => {
    // Arrange
    buildSite({ recipesDir: FIXTURE_RECIPES, ownCache: true });

    // Act
    const result = buildSite({ ownCache: false });

    // Assert
    const offending = result.output.split('\n').filter((line) => WARNING_LINE.test(line));
    expect(offending, offending.join('\n')).toEqual([]);
  });

  it('leaves no fixture path in the default content cache', { timeout: 180_000 }, () => {
    // Arrange
    buildSite({ recipesDir: FIXTURE_RECIPES, ownCache: true });

    // Act
    buildSite({ ownCache: false });
    const cache = readFileSync(join(repoRoot, 'node_modules', '.astro', 'data-store.json'), 'utf8');

    // Assert
    expect(cache).not.toContain('tests/fixtures/');
  });
});
