import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkRepositoryEnglishOnly } from '../../helpers/conventions/english-only';
import { listTrackedFiles } from '../../helpers/conventions/repository';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

describe('English-only repository sources', () => {
  it('reports no Spanish-specific characters outside the exempt paths', () => {
    // Arrange
    const trackedFiles = listTrackedFiles(repoRoot);

    // Act
    const violations = checkRepositoryEnglishOnly(repoRoot);

    // Assert
    expect(trackedFiles.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
