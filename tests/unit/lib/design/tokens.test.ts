import { describe, it, expect } from 'vitest';
import { contrastRatio } from '../../../../src/lib/color/contrast';
import { compactHeight, themes, tokens, type ColorTokens } from '../../../../src/lib/design/tokens';
import { noteTypes } from '../../../../src/lib/domain/note-types';
import { matchesMedia } from '../../../helpers/media';

const AAA_TEXT = 7;
const NON_TEXT = 3;
const RULE_MIN = 1.4;

type ColorSet = ColorTokens;
type Pair = readonly [name: string, foreground: string, background: string];

const rem = (value: string): number => {
  if (!value.endsWith('rem')) {
    throw new Error(`Expected a rem value, got "${value}"`);
  }
  return Number.parseFloat(value);
};

// Every rem length inside a value, including the bounds of clamp() expressions.
const remLengths = (value: string): number[] =>
  [...value.matchAll(/(\d*\.?\d+)rem/g)].map((match) => Number.parseFloat(match[1] ?? ''));

// Failure messages are prefixed with the label, so a theme failure names its theme.
const failingPairs = (label: string, pairs: readonly Pair[], minimum: number): string[] =>
  pairs
    .map(([name, foreground, background]) => ({
      name,
      ratio: contrastRatio(foreground, background),
    }))
    .filter(({ ratio }) => ratio < minimum)
    .map(({ name, ratio }) => `${label}: ${name}: ${ratio.toFixed(2)}:1`);

// The base colors first, then every theme's colors under the theme name.
const colorSets: readonly (readonly [label: string, colors: ColorSet])[] = [
  ['base', tokens.color],
  ...Object.entries(themes).map(([name, theme]) => [name, theme.color] as const),
];

describe('design tokens', () => {
  it('is deeply frozen', () => {
    // Arrange
    const objects = [tokens, tokens.color, tokens.color.note, tokens.font.size, tokens.size];

    // Act
    const frozen = objects.map((value) => Object.isFrozen(value));

    // Assert
    expect(frozen.every(Boolean)).toBe(true);
  });

  it('builds the color roles on the brand palette', () => {
    // Arrange
    const expected = {
      page: '#FAF6EF',
      surface: '#F1E9DC',
      text: '#2B231D',
      textMuted: '#54483F',
      accent: '#7D3350',
      onAccent: '#FFFFFF',
      border: '#857463',
      focus: '#2B231D',
      rating: '#9A6510',
      rule: '#C8B9A6',
    };

    // Act
    const roles = Object.fromEntries(
      Object.entries(tokens.color).filter(([name]) => name !== 'note'),
    );

    // Assert
    expect(roles).toEqual(expected);
  });

  it('keeps every font size at or above 1.125rem with a 1.25rem base', () => {
    // Arrange
    const sizes = Object.values(tokens.font.size);

    // Act
    const smallest = Math.min(...sizes.flatMap(remLengths));

    // Assert
    expect(sizes.every((size) => remLengths(size).length > 0)).toBe(true);
    expect(smallest).toBeGreaterThanOrEqual(1.125);
    expect(tokens.font.size.small).toBe('1.125rem');
    expect(tokens.font.size['0']).toBe('1.25rem');
  });

  it('expresses fixed font sizes in rem with the 1.25 ratio', () => {
    // Arrange
    const { small, '0': base, '1': one, '2': two } = tokens.font.size;

    // Act
    const values = [small, base, one, two].map(rem);

    // Assert
    expect(values).toEqual([1.125, 1.25, 1.5625, 1.953]);
  });

  it('keeps the body line height at 1.5 or more', () => {
    // Arrange
    const lineHeight = tokens.font.lineHeight.body;

    // Act
    const value = Number(lineHeight);

    // Assert
    expect(value).toBeGreaterThanOrEqual(1.5);
  });

  it('defines the touch and primary control sizes', () => {
    // Arrange
    const { touchMin, controlPrimary, checkboxBox, focusWidth, focusOffset } = tokens.size;

    // Act
    const sizes = { touchMin, controlPrimary, checkboxBox, focusWidth, focusOffset };

    // Assert
    expect(sizes).toEqual({
      touchMin: '3rem',
      controlPrimary: '3.5rem',
      checkboxBox: '2rem',
      focusWidth: '3px',
      focusOffset: '2px',
    });
  });

  it('defines the space scale and the radius scale', () => {
    // Arrange
    const expectedSpace = ['2xs', 'xs', 's', 'm', 'l', 'xl', '2xl', '3xl'];

    // Act
    const spaceKeys = Object.keys(tokens.space);

    // Assert
    expect(spaceKeys).toEqual(expectedSpace);
    expect(tokens.radius).toEqual({ control: '0.5rem', media: '0.75rem', pill: '999rem' });
  });

  it('defines the rule width as one pixel', () => {
    // Arrange
    const { ruleWidth } = tokens.size;

    // Act
    const value = ruleWidth;

    // Assert
    expect(value).toBe('1px');
  });

  it('matches the compact-height condition on a phone in landscape only', () => {
    // Arrange
    const landscape = { width: 844, height: 390 };
    const portrait = { width: 390, height: 844 };

    // Act
    const results = [matchesMedia(compactHeight, landscape), matchesMedia(compactHeight, portrait)];

    // Assert
    expect(results).toEqual([true, false]);
  });
});

describe('site bar token', () => {
  it('sizes the site bar to hold a touch target with padding on both sides', () => {
    // Arrange
    const { siteBar, touchMin } = tokens.size;
    const padding = tokens.space.s;

    // Act
    const siteBarRem = rem(siteBar);
    const minimumRem = rem(touchMin) + 2 * rem(padding);

    // Assert
    expect(siteBar).toBe('4.5rem');
    expect(siteBarRem).toBeGreaterThanOrEqual(minimumRem);
  });
});

describe.each(colorSets)('%s color set', (label, colors) => {
  it('reaches at least 7:1 for every text role on page and surface', () => {
    // Arrange
    const { page, surface, text, textMuted, accent, onAccent } = colors;
    const pairs = [
      ['text on page', text, page],
      ['text on surface', text, surface],
      ['text-muted on page', textMuted, page],
      ['text-muted on surface', textMuted, surface],
      ['accent on page', accent, page],
      ['accent on surface', accent, surface],
      ['on-accent on accent', onAccent, accent],
    ] as const;

    // Act
    const failing = failingPairs(label, pairs, AAA_TEXT);

    // Assert
    expect(failing).toEqual([]);
  });

  it('reaches at least 3:1 for every non-text role on page and surface', () => {
    // Arrange
    const { page, surface, border, focus, rating } = colors;
    const pairs = [
      ['border on page', border, page],
      ['border on surface', border, surface],
      ['focus on page', focus, page],
      ['focus on surface', focus, surface],
      ['rating on page', rating, page],
      ['rating on surface', rating, surface],
    ] as const;

    // Act
    const failing = failingPairs(label, pairs, NON_TEXT);

    // Assert
    expect(failing).toEqual([]);
  });

  it('defines a background and border meeting the contrast rules for every note type', () => {
    // Arrange
    const { page, text, note } = colors;

    // Act
    const failing = noteTypes.flatMap(({ id }) => {
      const noteColors = note[id];
      return [
        ...failingPairs(label, [[`text on ${id}`, text, noteColors.background]], AAA_TEXT),
        ...failingPairs(
          label,
          [
            [`${id} border on its background`, noteColors.border, noteColors.background],
            [`${id} border on page`, noteColors.border, page],
          ],
          NON_TEXT,
        ),
      ];
    });

    // Assert
    expect(Object.keys(note)).toEqual(noteTypes.map(({ id }) => id));
    expect(failing).toEqual([]);
  });

  it('keeps the rule role at 1.4:1 or more on page and surface, and below the border ratio on page', () => {
    // Arrange
    const { page, surface, border, rule } = colors;
    const pairs = [
      ['rule on page', rule, page],
      ['rule on surface', rule, surface],
    ] as const;

    // Act
    const failing = failingPairs(label, pairs, RULE_MIN);
    const ruleBelowBorder = contrastRatio(rule, page) < contrastRatio(border, page);

    // Assert
    expect(failing).toEqual([]);
    expect(ruleBelowBorder).toBe(true);
  });

  it('gives every note type a distinct border color', () => {
    // Arrange
    const borders = Object.values(colors.note).map(({ border }) => border.toUpperCase());

    // Act
    const distinct = new Set(borders);

    // Assert
    expect(distinct.size).toBe(noteTypes.length);
  });
});
