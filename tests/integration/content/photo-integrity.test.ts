import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { checkPhotoIntegrity, findCatalogGaps } from '../../../src/tools/recipes/catalog';
import { sha256Of } from '../../../src/tools/importer/photo';
import { buildSnapshot } from '../../helpers/builders/snapshot';

const SLUG = 'pollo-con-mole';
let root = '';
let dirs = { recipesDir: '', snapshotsDir: '' };

// A temporary catalog: the valid fixture recipe and a snapshot that records its photo hash.
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'casa-icaco-catalog-'));
  dirs = { recipesDir: join(root, 'recipes'), snapshotsDir: join(root, 'snapshots') };
  cpSync(join(process.cwd(), 'tests/fixtures/recipes/valid'), dirs.recipesDir, { recursive: true });
  mkdirSync(dirs.snapshotsDir);
  const photoSha256 = sha256Of(join(dirs.recipesDir, SLUG, 'photo.jpg'));
  writeFileSync(
    join(dirs.snapshotsDir, `${SLUG}.json`),
    JSON.stringify(buildSnapshot({ photoSha256 })),
  );
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('photo integrity', () => {
  it('accepts a photo that matches its recorded hash', () => {
    // Arrange
    const slug = SLUG;

    // Act
    const issues = checkPhotoIntegrity(slug, dirs);

    // Assert
    expect(issues).toEqual([]);
  });

  it('names the recipe whose photo was replaced', () => {
    // Arrange
    const photo = join(dirs.recipesDir, SLUG, 'photo.jpg');
    execFileSync('magick', ['-size', '600x315', 'xc:#2f6b3a', '-interlace', 'JPEG', photo]);

    // Act
    const issues = checkPhotoIntegrity(SLUG, dirs);

    // Assert
    expect(issues).toEqual([
      { slug: SLUG, path: 'photo.file', message: expect.stringMatching(/hash/) as unknown },
    ]);
  });

  it('reports a photo that breaks the JPEG constraints', () => {
    // Arrange
    const photo = join(dirs.recipesDir, SLUG, 'photo.jpg');
    execFileSync('magick', ['-size', '640x480', 'xc:#2f6b3a', photo]);
    const snapshot = buildSnapshot({ photoSha256: sha256Of(photo) });
    writeFileSync(join(dirs.snapshotsDir, `${SLUG}.json`), JSON.stringify(snapshot));

    // Act
    const messages = checkPhotoIntegrity(SLUG, dirs).map((issue) => issue.message);

    // Assert
    expect(messages).toEqual([
      expect.stringMatching(/640 x 480/),
      expect.stringMatching(/progressive/),
    ]);
  });
});

describe('catalog completeness', () => {
  it('names a snapshot without a recipe folder', () => {
    // Arrange
    writeFileSync(
      join(dirs.snapshotsDir, 'ensalada-de-quinoa.json'),
      JSON.stringify(buildSnapshot()),
    );

    // Act
    const gaps = findCatalogGaps(dirs);

    // Assert
    expect(gaps).toEqual({ missing: ['ensalada-de-quinoa'], orphans: [] });
  });

  it('names a recipe folder without a snapshot', () => {
    // Arrange
    mkdirSync(join(dirs.recipesDir, 'receta-huerfana'));

    // Act
    const gaps = findCatalogGaps(dirs);

    // Assert
    expect(gaps).toEqual({ missing: [], orphans: ['receta-huerfana'] });
  });
});
