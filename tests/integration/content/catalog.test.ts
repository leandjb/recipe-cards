import { describe, it, expect } from 'vitest';
import {
  findCatalogGaps,
  listSnapshotSlugs,
  checkPhotoIntegrity,
} from '../../../src/tools/recipes/catalog';
import {
  checkRecipes,
  DEFAULT_RECIPES_DIR,
  DEFAULT_SNAPSHOTS_DIR,
  formatIssue,
  listRecipeSlugs,
} from '../../../src/tools/recipes/check-recipes';

const dirs = { recipesDir: DEFAULT_RECIPES_DIR, snapshotsDir: DEFAULT_SNAPSHOTS_DIR };

describe('recipe catalog', () => {
  it('has one adapted recipe per snapshot and no recipe without a snapshot', () => {
    // Arrange
    const snapshots = listSnapshotSlugs(dirs.snapshotsDir);

    // Act
    const gaps = findCatalogGaps(dirs);

    // Assert
    expect(snapshots.length).toBeGreaterThan(0);
    expect(gaps).toEqual({ missing: [], orphans: [] });
  });

  it('validates every recipe against the schema and its snapshot', () => {
    // Arrange
    const slugs = listRecipeSlugs(dirs.recipesDir);

    // Act
    const issues = checkRecipes({ ...dirs, slugs }).map(formatIssue);

    // Assert
    expect(slugs.length).toBeGreaterThan(0);
    expect(issues).toEqual([]);
  });

  it('keeps every photo identical to its recorded hash and within the JPEG constraints', () => {
    // Arrange
    const slugs = listRecipeSlugs(dirs.recipesDir);

    // Act
    const issues = slugs.flatMap((slug) => checkPhotoIntegrity(slug, dirs)).map(formatIssue);

    // Assert
    expect(slugs.length).toBeGreaterThan(0);
    expect(issues).toEqual([]);
  });
});
