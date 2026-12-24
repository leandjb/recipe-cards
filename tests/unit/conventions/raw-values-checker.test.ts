import { describe, it, expect } from 'vitest';
import { checkRawValues } from '../../helpers/conventions/raw-values';
import { readConventionFixture } from '../../helpers/conventions/fixtures';

describe('checkRawValues', () => {
  it('flags hex, rgb, rgba and hsl colors in a stylesheet with file and line', () => {
    // Arrange
    const content = readConventionFixture('raw-values/raw-color.css.fixture');

    // Act
    const violations = checkRawValues('src/styles/note.css', content);

    // Assert
    expect(violations.map(({ file, line }) => `${file}:${String(line)}`)).toEqual([
      'src/styles/note.css:2',
      'src/styles/note.css:3',
      'src/styles/note.css:4',
      'src/styles/note.css:5',
    ]);
  });

  it('flags font sizes that are not token references', () => {
    // Arrange
    const content = readConventionFixture('raw-values/raw-font-size.css.fixture');

    // Act
    const violations = checkRawValues('src/styles/title.css', content);

    // Assert
    expect(violations.map(({ line }) => line)).toEqual([2, 6]);
  });

  it('accepts token references, calc over tokens and inherit', () => {
    // Arrange
    const content = readConventionFixture('raw-values/token-values.css.fixture');

    // Act
    const violations = checkRawValues('src/styles/title.css', content);

    // Assert
    expect(violations).toEqual([]);
  });

  it('checks only style blocks and style attributes of an Astro component', () => {
    // Arrange
    const content = readConventionFixture('raw-values/component.astro.fixture');

    // Act
    const violations = checkRawValues('src/components/ui/Card.astro', content);

    // Assert
    expect(violations.map(({ line }) => line)).toEqual([7, 11, 12]);
  });

  it('flags colors in TypeScript under src/components and src/client', () => {
    // Arrange
    const content = readConventionFixture('raw-values/component.ts.fixture');

    // Act
    const violations = ['src/components/ui/theme.ts', 'src/client/theme.ts'].flatMap((file) =>
      checkRawValues(file, content),
    );

    // Assert
    expect(violations.map(({ file }) => file)).toEqual([
      'src/components/ui/theme.ts',
      'src/client/theme.ts',
    ]);
  });

  it('ignores the token source, the palette, assets and other TypeScript', () => {
    // Arrange
    const content = readConventionFixture('raw-values/raw-color.css.fixture');
    const exempt = [
      'src/lib/design/tokens.ts',
      'src/lib/brand/palette.ts',
      'src/assets/icons/alert.svg',
      'src/assets/brand/mark.css',
      'src/lib/color/contrast.ts',
      'src/tools/brand/assets.ts',
    ];

    // Act
    const violations = exempt.flatMap((file) => checkRawValues(file, content));

    // Assert
    expect(violations).toEqual([]);
  });
});
