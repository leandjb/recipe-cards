import { describe, expect, it } from 'vitest';
import { formatCount, formatIngredient, formatNumber } from '../../../../src/lib/format/number';
import { copy } from '../../../../src/lib/copy/es-co';

describe('Spanish quantity formatting', () => {
  it('formats decimal numbers and unit fractions', () => {
    // Arrange
    const numbers = [2.5, 2];
    const counts = [0.5, 1.5, 0.75, 2];

    // Act
    const formattedNumbers = numbers.map(formatNumber);
    const formattedCounts = counts.map(formatCount);

    // Assert
    expect(formattedNumbers).toEqual(['2,5', '2']);
    expect(formattedCounts).toEqual(['½', '1 ½', '¾', '2']);
  });

  it('formats grams with a household measure and singular word', () => {
    // Arrange
    const grams = {
      quantity: 250,
      unit: 'g',
      name: 'presas de pollo sin piel',
      household: '2 presas medianas',
    };
    const singular = {
      quantity: 1,
      unit: 'g',
      name: 'fr\u00edjol',
      household: 'una porci\u00f3n',
    };

    // Act
    const result = formatIngredient(grams, copy.format);
    const singularResult = formatIngredient(singular, copy.format);

    // Assert
    expect(result).toBe('250 gramos de presas de pollo sin piel (2 presas medianas)');
    expect(singularResult).toBe('1 gramo de fr\u00edjol (una porci\u00f3n)');
  });

  it('formats milliliters with decimals and preparation', () => {
    // Arrange
    const ingredient = {
      quantity: 2.5,
      unit: 'ml',
      name: 'aceite',
      preparation: 'medido',
      household: 'media cucharadita',
    };

    // Act
    const result = formatIngredient(ingredient, copy.format);

    // Assert
    expect(result).toBe('2,5 mililitros de aceite, medido (media cucharadita)');
  });

  it('formats unit fractions and preparation', () => {
    // Arrange
    const ingredient = {
      quantity: 0.5,
      unit: 'unit',
      name: 'cebolla',
      preparation: 'picada finita',
    };

    // Act
    const result = formatIngredient(ingredient, copy.format);

    // Assert
    expect(result).toBe('½ cebolla, picada finita');
  });

  it('formats pinch and to-taste ingredients', () => {
    // Arrange
    const pinch = { unit: 'pinch', name: 'sal' };
    const toTaste = { unit: 'to-taste', name: 'cilantro', preparation: 'picado' };

    // Act
    const pinchResult = formatIngredient(pinch, copy.format);
    const toTasteResult = formatIngredient(toTaste, copy.format);

    // Assert
    expect(pinchResult).toBe('Sal: una pizca');
    expect(toTasteResult).toBe('Cilantro: al gusto, picado');
  });
});
