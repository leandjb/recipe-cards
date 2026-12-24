import { describe, it, expect } from 'vitest';
import { checkFlatDepth } from '../../helpers/conventions/flat-depth';
import { readConventionFixture } from '../../helpers/conventions/fixtures';

describe('checkFlatDepth', () => {
  it('reports a box-shadow and a text-shadow with file and line', () => {
    // Arrange
    const content = readConventionFixture('flat-depth/shadows.css.fixture');

    // Act
    const violations = checkFlatDepth('src/styles/card.css', content);

    // Assert
    expect(violations.map(({ file, line }) => `${file}:${String(line)}`)).toEqual([
      'src/styles/card.css:2',
      'src/styles/card.css:6',
    ]);
  });

  it('accepts a shadow set to none', () => {
    // Arrange
    const content = 'a {\n  box-shadow: none;\n  text-shadow: none;\n}\n';

    // Act
    const violations = checkFlatDepth('src/styles/flat.css', content);

    // Assert
    expect(violations).toEqual([]);
  });

  it('reports a scale transform inside a hover or focus rule only', () => {
    // Arrange
    const content = readConventionFixture('flat-depth/hover-scale.css.fixture');

    // Act
    const violations = checkFlatDepth('src/styles/card.css', content);

    // Assert
    expect(violations.map(({ line }) => line)).toEqual([2, 11]);
  });

  it('checks only the style block of an Astro component', () => {
    // Arrange
    const content = [
      '---',
      '---',
      '<p style="box-shadow: 0 1px 2px var(--color-text)">text</p>',
      '<style>',
      '  .a:hover {',
      '    transform: scale(1.1);',
      '  }',
      '</style>',
    ].join('\n');

    // Act
    const violations = checkFlatDepth('src/components/ui/Card.astro', content);

    // Assert
    expect(violations.map(({ line }) => line)).toEqual([3, 6]);
  });

  it('ignores the token source and SVG assets', () => {
    // Arrange
    const content = readConventionFixture('flat-depth/shadow-in-tokens.ts.fixture');

    // Act
    const violations = [
      ...checkFlatDepth('src/lib/design/tokens.ts', content),
      ...checkFlatDepth('src/assets/brand/mark.svg', content),
    ];

    // Assert
    expect(violations).toEqual([]);
  });

  it('ignores files outside src/', () => {
    // Arrange
    const content = 'a { box-shadow: 0 1px 2px #000; }';

    // Act
    const violations = checkFlatDepth('tests/helpers/card.css', content);

    // Assert
    expect(violations).toEqual([]);
  });
});
