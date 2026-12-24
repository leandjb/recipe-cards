import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it, expect } from 'vitest';
import { buildScaffold, renderScaffold, writeScaffold } from '../../../src/tools/importer/scaffold';
import { buildSnapshot } from '../../helpers/builders/snapshot';

const dirs: string[] = [];
const tempDir = (): string => {
  const dir = mkdtempSync(join(tmpdir(), 'casa-icaco-scaffold-'));
  dirs.push(dir);
  return dir;
};

afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('writeScaffold', () => {
  it('writes recipe.yaml for a snapshot without a recipe file', () => {
    // Arrange
    const recipesDir = tempDir();
    const snapshot = buildSnapshot();

    // Act
    const written = writeScaffold(recipesDir, snapshot);

    // Assert
    const file = join(recipesDir, snapshot.slug, 'recipe.yaml');
    expect(written).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe(renderScaffold(buildScaffold(snapshot)));
  });

  it('never overwrites an existing recipe file', () => {
    // Arrange
    const recipesDir = tempDir();
    const snapshot = buildSnapshot();
    const folder = join(recipesDir, snapshot.slug);
    mkdirSync(folder);
    writeFileSync(join(folder, 'recipe.yaml'), 'title: Receta adaptada\n');

    // Act
    const written = writeScaffold(recipesDir, snapshot);

    // Assert
    expect(written).toBe(false);
    expect(readFileSync(join(folder, 'recipe.yaml'), 'utf8')).toBe('title: Receta adaptada\n');
    expect(existsSync(join(folder, 'photo.jpg'))).toBe(false);
  });
});
