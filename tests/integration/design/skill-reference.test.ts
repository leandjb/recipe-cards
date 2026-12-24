import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { REFERENCE_PATH, renderReference } from '../../../src/tools/design/tokens-reference';

describe('apply-design-system token reference', () => {
  it('matches the token source; run pnpm design:reference after changing tokens', () => {
    // Arrange
    const expected = renderReference();

    // Act
    const actual = readFileSync(new URL(`../../../${REFERENCE_PATH}`, import.meta.url), 'utf8');

    // Assert
    expect(actual).toBe(expected);
  });
});
