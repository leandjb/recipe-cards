import { describe, it, expect } from 'vitest';
import { cssVariableName, toCssVariables } from '../../../../src/lib/design/css-variables';
import { tokens } from '../../../../src/lib/design/tokens';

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
