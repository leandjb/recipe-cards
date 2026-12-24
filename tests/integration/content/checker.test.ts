import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { runCommand } from '../../helpers/process';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const SNAPSHOTS_DIR = 'tests/fixtures/recipes/snapshots';

const check = (recipesDir: string, slugs: string[] = []) =>
  runCommand('pnpm', ['--silent', 'recipes:check', ...slugs], {
    cwd: repoRoot,
    env: { RECIPES_DIR: recipesDir, SNAPSHOTS_DIR },
  });

describe('recipe checker', () => {
  it('exits 0 for the valid fixture', () => {
    // Arrange
    const recipesDir = 'tests/fixtures/recipes/valid';

    // Act
    const result = check(recipesDir);

    // Assert
    expect(result.status, result.output).toBe(0);
  });

  it('exits 1 for the invalid fixture with a "slug path: message" line', () => {
    // Arrange
    const recipesDir = 'tests/fixtures/recipes/invalid';

    // Act
    const result = check(recipesDir, ['pollo-con-mole']);

    // Assert
    expect(result.status).toBe(1);
    expect(result.output).toMatch(/^pollo-con-mole difficulty: .+$/m);
  });

  it('exits 1 when a requested slug has no recipe file', () => {
    // Arrange
    const recipesDir = 'tests/fixtures/recipes/valid';

    // Act
    const result = check(recipesDir, ['receta-inexistente']);

    // Assert
    expect(result.status).toBe(1);
    expect(result.output).toMatch(/^receta-inexistente \(root\): .+$/m);
  });
});
