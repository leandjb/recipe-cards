import { describe, it, expect } from 'vitest';
import {
  parseGrams,
  parseIsoDuration,
  parseServings,
  parseSpanishDuration,
} from '../../../../src/lib/recipe/parse';

describe('parseIsoDuration', () => {
  it('converts minutes-only durations', () => {
    // Arrange
    const input = 'PT20M';

    // Act
    const minutes = parseIsoDuration(input);

    // Assert
    expect(minutes).toBe(20);
  });

  it('converts hours and minutes to total minutes', () => {
    // Arrange
    const input = 'PT1H15M';

    // Act
    const minutes = parseIsoDuration(input);

    // Assert
    expect(minutes).toBe(75);
  });

  it('converts a zero duration to zero', () => {
    // Arrange
    const input = 'PT0M';

    // Act
    const minutes = parseIsoDuration(input);

    // Assert
    expect(minutes).toBe(0);
  });

  it('throws on input that is not an ISO 8601 duration', () => {
    // Arrange
    const input = '20 minutos';

    // Act
    const parse = () => parseIsoDuration(input);

    // Assert
    expect(parse).toThrow(/20 minutos/);
  });
});

describe('parseGrams', () => {
  it('reads a Spanish gram value', () => {
    // Arrange
    const input = '10 gramos';

    // Act
    const grams = parseGrams(input);

    // Assert
    expect(grams).toBe(10);
  });

  it('reads the abbreviated gram value', () => {
    // Arrange
    const input = '4g';

    // Act
    const grams = parseGrams(input);

    // Assert
    expect(grams).toBe(4);
  });

  it('reads a decimal gram value', () => {
    // Arrange
    const input = '1.5 gramos';

    // Act
    const grams = parseGrams(input);

    // Assert
    expect(grams).toBe(1.5);
  });

  it('returns null when the value is missing', () => {
    // Arrange
    const input = undefined;

    // Act
    const grams = parseGrams(input);

    // Assert
    expect(grams).toBeNull();
  });
});

describe('parseSpanishDuration', () => {
  it.each([
    ['20 minutos', 20],
    ['1 minuto', 1],
    ['20 a 30 minutos', 20],
    ['6 a 8 horas', 360],
    ['1 hora y 15 minutos', 75],
    ['2 horas', 120],
  ])('reads "%s" as %s minutes', (text, expected) => {
    // Arrange
    const input = text;

    // Act
    const minutes = parseSpanishDuration(input);

    // Assert
    expect(minutes).toBe(expected);
  });

  it('throws on text without a duration', () => {
    // Arrange
    const input = 'toda la noche';

    // Act
    const parse = () => parseSpanishDuration(input);

    // Assert
    expect(parse).toThrow(/toda la noche/);
  });
});

describe('parseServings', () => {
  it.each([
    ['7 porciones', 7],
    ['1 porci\u00f3n', 1],
    ['6 servings', 6],
    ['4 porciones:', 4],
  ])('reads "%s" as %s', (text, expected) => {
    // Arrange
    const input = text;

    // Act
    const servings = parseServings(input);

    // Assert
    expect(servings).toBe(expected);
  });

  it('throws when the text has no positive count', () => {
    // Arrange
    const input = 'varias porciones';

    // Act
    const parse = () => parseServings(input);

    // Assert
    expect(parse).toThrow(/varias porciones/);
  });
});
