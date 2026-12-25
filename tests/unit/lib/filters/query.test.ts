import { describe, expect, it } from 'vitest';
import { parsePage, parseSelection, serializeSelection } from '../../../../src/lib/filters/query';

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

  it.each([
    ['?pagina=2', 2],
    ['', 1],
    ['?pagina=dos', 1],
    ['?pagina=0', 1],
    ['?pagina=-1', 1],
    ['?pagina=2.5', 1],
  ])('parses the page from %s', (search, expected) => {
    // Arrange
    const params = new URLSearchParams(search);

    // Act
    const page = parsePage(params);

    // Assert
    expect(page).toBe(expected);
  });

  it('writes the page only above 1, after the filters', () => {
    // Arrange
    const selection = parseSelection('?comida=cena');

    // Act
    const first = serializeSelection(selection, 1);
    const third = serializeSelection(selection, 3);

    // Assert
    expect(first).toBe('comida=cena');
    expect(third).toBe('comida=cena&pagina=3');
  });
});
