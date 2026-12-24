import { describe, expect, it } from 'vitest';
import { parseSelection, serializeSelection } from '../../../../src/lib/filters/query';

describe('Filter URL selection', () => {
  it('parses known slugs and ignores unknown values', () => {
    // Arrange
    const search =
      '?comida=cena&dieta=sin-gluten&sabor=picante&cocina=estufa&dificultad=3&comida=desayuno&dieta=merienda-galactica';

    // Act
    const selection = parseSelection(search);

    // Assert
    expect(selection).toEqual({
      mealTypes: ['dinner', 'breakfast'],
      diets: ['gluten-free'],
      mainFlavors: ['spicy'],
      equipment: ['stove'],
      difficulty: [3],
    });
  });

  it('round-trips selection through the Spanish query parameters', () => {
    // Arrange
    const selection = {
      mealTypes: ['dinner'],
      diets: ['gluten-free'],
      mainFlavors: ['spicy'],
      equipment: ['stove'],
      difficulty: [3],
    };

    // Act
    const query = serializeSelection(selection);
    const parsed = parseSelection(query);

    // Assert
    expect(query).toBe('comida=cena&dieta=sin-gluten&sabor=picante&cocina=estufa&dificultad=3');
    expect(parsed).toEqual({
      mealTypes: ['dinner'],
      diets: ['gluten-free'],
      mainFlavors: ['spicy'],
      equipment: ['stove'],
      difficulty: [3],
    });
  });

  it('serializes an empty selection as an empty query', () => {
    // Arrange
    const selection = {
      mealTypes: [],
      diets: [],
      mainFlavors: [],
      equipment: [],
      difficulty: [],
    };

    // Act
    const query = serializeSelection(selection);

    // Assert
    expect(query).toBe('');
  });
});
