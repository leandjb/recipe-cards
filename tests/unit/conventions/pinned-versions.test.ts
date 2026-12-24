import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkPinnedVersions } from '../../helpers/conventions/pinned-versions';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

describe('pinned dependencies in package.json', () => {
  it('pins every dependency to an exact version', () => {
    // Arrange
    const text = readFileSync(join(repoRoot, 'package.json'), 'utf8');

    // Act
    const violations = checkPinnedVersions(text);

    // Assert
    expect(violations).toEqual([]);
  });
});
