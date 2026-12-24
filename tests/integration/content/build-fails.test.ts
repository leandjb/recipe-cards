import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, it, expect } from 'vitest';
import { runCommand } from '../../helpers/process';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const outDirs: string[] = [];

// Builds into a temporary folder inside the ignored .astro/ folder, because Astro moves files
// into the output folder and a rename across file systems fails.
const build = (recipesDir: string) => {
  const parent = join(repoRoot, '.astro');
  mkdirSync(parent, { recursive: true });
  const outDir = mkdtempSync(join(parent, 'build-test-'));
  outDirs.push(outDir);
  return runCommand('pnpm', ['exec', 'astro', 'build', '--outDir', outDir], {
    cwd: repoRoot,
    env: { RECIPES_DIR: recipesDir, ASTRO_TELEMETRY_DISABLED: '1' },
  });
};

afterEach(() => {
  for (const dir of outDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('site build with recipe content', () => {
  it('succeeds with the valid fixture', { timeout: 180_000 }, () => {
    // Arrange
    const recipesDir = './tests/fixtures/recipes/valid';

    // Act
    const result = build(recipesDir);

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
      const result = build(recipesDir);

      // Assert
      expect(result.status).not.toBe(0);
      expect(result.output).toMatch(
        /recipes → pollo-con-mole data does not match collection schema/,
      );
      expect(result.output).toMatch(/^\s*difficulty: /m);
    },
  );
});
