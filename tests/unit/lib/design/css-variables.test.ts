import { describe, it, expect } from 'vitest';
import {
  cssVariableName,
  tokenEntries,
  toCssVariables,
  toThemeCss,
} from '../../../../src/lib/design/css-variables';
import { themes, tokens } from '../../../../src/lib/design/tokens';

describe('toCssVariables', () => {
  it('turns nested camelCase keys into kebab-case custom properties', () => {
    // Arrange
    const source = { color: { note: { grandmaSecret: { background: '#E4EBD9' } } } };

    // Act
    const css = toCssVariables(source);

    // Assert
    expect(css).toBe('--color-note-grandma-secret-background: #E4EBD9;');
  });

  it('keeps kebab-case and numeric keys as they are', () => {
    // Arrange
    const source = {
      color: { note: { 'food-safety': { border: '#A2402C' } } },
      space: { '2xs': '0.25rem' },
    };

    // Act
    const css = toCssVariables(source);

    // Assert
    expect(css).toBe('--color-note-food-safety-border: #A2402C; --space-2xs: 0.25rem;');
  });

  it('preserves values exactly, including quotes and functions', () => {
    // Arrange
    const source = {
      font: { display: "'Fraunces Variable', serif", size: { '3': 'clamp(1rem, 1vw, 2rem)' } },
    };

    // Act
    const css = toCssVariables(source);

    // Assert
    expect(css).toBe(
      "--font-display: 'Fraunces Variable', serif; --font-size-3: clamp(1rem, 1vw, 2rem);",
    );
  });

  it('produces the same output for the same tokens', () => {
    // Arrange
    const source = tokens;

    // Act
    const outputs = [toCssVariables(source), toCssVariables(source)];

    // Assert
    expect(outputs[0]).toBe(outputs[1]);
    expect(outputs[0]).toContain('--color-text-muted: #54483F;');
    expect(outputs[0]).toContain('--size-touch-min: 3rem;');
  });

  it('names a single token path with the same rule', () => {
    // Arrange
    const path = ['color', 'onAccent'];

    // Act
    const name = cssVariableName(path);

    // Assert
    expect(name).toBe('--color-on-accent');
  });
});

describe('toThemeCss', () => {
  it('emits one block per theme with the data-theme selector', () => {
    // Arrange
    const selector = ":root[data-theme='solarized-light'], [data-theme='solarized-light']";

    // Act
    const css = toThemeCss(themes);

    // Assert
    expect(css.split(selector)).toHaveLength(2);
  });

  it('contains only color custom properties', () => {
    // Arrange
    const source = themes;

    // Act
    const names = [...toThemeCss(source).matchAll(/(--[\w-]+):/g)].map((match) => match[1]);

    // Assert
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((name) => name?.startsWith('--color-'))).toBe(true);
  });

  it('names only properties that the base tokens define', () => {
    // Arrange
    const baseNames = new Set(tokenEntries(tokens).map(([name]) => name));

    // Act
    const names = [...toThemeCss(themes).matchAll(/(--[\w-]+):/g)].map((match) => match[1]);

    // Assert
    expect(names.every((name) => baseNames.has(name ?? ''))).toBe(true);
  });

  it('yields an empty string for an empty theme record', () => {
    // Arrange
    const source = {};

    // Act
    const css = toThemeCss(source);

    // Assert
    expect(css).toBe('');
  });
});
