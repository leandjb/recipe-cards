import { describe, it, expect } from 'vitest';
import { checkAccentUsage } from '../../helpers/conventions/accent-usage';
import { readConventionFixture } from '../../helpers/conventions/fixtures';

describe('checkAccentUsage', () => {
  it('flags the accent token in a component that is not allowed, with file and line', () => {
    // Arrange
    const content = readConventionFixture('accent-usage/uses-accent.astro.fixture');

    // Act
    const violations = checkAccentUsage('src/components/catalog/Badge.astro', content);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ file: 'src/components/catalog/Badge.astro', line: 5 });
  });

  it('allows the primary button, the lower third, the brand header and the token emitter', () => {
    // Arrange
    const content = readConventionFixture('accent-usage/uses-accent.astro.fixture');
    const allowed = [
      'src/components/ui/Button.astro',
      'src/components/ui/LowerThird.astro',
      'src/components/brand/BrandHeader.astro',
      'src/components/ui/DesignTokens.astro',
      'src/lib/design/tokens.ts',
      'src/lib/design/css-variables.ts',
    ];

    // Act
    const violations = allowed.flatMap((file) => checkAccentUsage(file, content));

    // Assert
    expect(violations).toEqual([]);
  });

  it('ignores other tokens whose names only start like the accent', () => {
    // Arrange
    const content = readConventionFixture('accent-usage/uses-on-accent-and-text.css.fixture');

    // Act
    const violations = checkAccentUsage('src/styles/badge.css', content);

    // Assert
    expect(violations).toEqual([]);
  });
});
