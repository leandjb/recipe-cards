import { describe, it, expect } from 'vitest';
import { relativeLuminance } from '../../../../src/lib/color/contrast';
import { tokenEntries, type TokenTree } from '../../../../src/lib/design/css-variables';
import { themes, tokens } from '../../../../src/lib/design/tokens';

const MIN_PAGE_LUMINANCE = 0.8;

// Every color property name, such as `--color-text`, in key order.
const colorNames = (color: TokenTree): string[] =>
  tokenEntries({ color })
    .map(([name]) => name)
    .sort();

describe('themes', () => {
  it('gives every theme the same color keys as the base tokens', () => {
    // Arrange
    const expected = colorNames(tokens.color);

    // Act
    const keys = Object.values(themes).map((theme) => colorNames(theme.color));

    // Assert
    expect(keys).toEqual(Object.values(themes).map(() => expected));
  });

  it('is deeply frozen', () => {
    // Arrange
    const objects = [
      themes,
      ...Object.values(themes),
      ...Object.values(themes).map((theme) => theme.color),
      ...Object.values(themes).map((theme) => theme.color.note),
    ];

    // Act
    const frozen = objects.map((value) => Object.isFrozen(value));

    // Assert
    expect(frozen.every(Boolean)).toBe(true);
  });

  it('defines the Solarized Light page, surface and text colors', () => {
    // Arrange
    const { page, surface, text } = themes['solarized-light'].color;

    // Act
    const roles = { page, surface, text };

    // Assert
    expect(roles).toEqual({ page: '#FDF6E3', surface: '#EEE8D5', text: '#073642' });
  });

  it('defines the Solarized Light rule color', () => {
    // Arrange
    const { rule } = themes['solarized-light'].color;

    // Act
    const value = rule;

    // Assert
    expect(value).toBe('#93A1A1');
  });

  it('keeps every theme page light enough to read as a paper background', () => {
    // Arrange
    const pages = Object.entries(themes).map(([name, theme]) => ({
      name,
      luminance: relativeLuminance(theme.color.page),
    }));

    // Act
    const tooDark = pages.filter(({ luminance }) => luminance < MIN_PAGE_LUMINANCE);

    // Assert
    expect(tooDark).toEqual([]);
  });
});
