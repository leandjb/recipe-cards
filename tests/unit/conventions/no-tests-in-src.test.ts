import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkNoTestsInSrc } from '../../helpers/conventions/no-tests-in-src';
import { listTrackedFiles } from '../../helpers/conventions/repository';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

describe('no test files under src/', () => {
  it('finds no *.test.ts or *.spec.ts file in the repository', () => {
    // Arrange
    const files = listTrackedFiles(repoRoot);

    // Act
    const violations = checkNoTestsInSrc(files);

    // Assert
    expect(files.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
