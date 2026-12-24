import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkRepositoryAccentUsage } from '../../helpers/conventions/accent-usage';
import { checkRepositoryFlatDepth } from '../../helpers/conventions/flat-depth';
import { checkRepositoryNoEmoji } from '../../helpers/conventions/no-emoji';
import { checkRepositoryRawValues } from '../../helpers/conventions/raw-values';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

describe('design conventions in src/', () => {
  it('uses no raw colors or raw font sizes outside the token source', () => {
    // Arrange
    const root = repoRoot;

    // Act
    const violations = checkRepositoryRawValues(root);

    // Assert
    expect(violations).toEqual([]);
  });

  it('uses the accent color only where it is allowed', () => {
    // Arrange
    const root = repoRoot;

    // Act
    const violations = checkRepositoryAccentUsage(root);

    // Assert
    expect(violations).toEqual([]);
  });

  it('contains no emoji pictographs', () => {
    // Arrange
    const root = repoRoot;

    // Act
    const violations = checkRepositoryNoEmoji(root);

    // Assert
    expect(violations).toEqual([]);
  });

  it('declares no shadows and no hover scaling', () => {
    // Arrange
    const root = repoRoot;

    // Act
    const violations = checkRepositoryFlatDepth(root);

    // Assert
    expect(violations).toEqual([]);
  });
});
