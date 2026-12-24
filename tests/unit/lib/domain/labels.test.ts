import { describe, it, expect } from 'vitest';
import { copy } from '../../../../src/lib/copy/es-co';
import { cookingMethods } from '../../../../src/lib/domain/cooking-methods';
import { difficultyLabelKey, difficultyLevels } from '../../../../src/lib/domain/difficulty';
import { diets } from '../../../../src/lib/domain/diets';
import { equipment } from '../../../../src/lib/domain/equipment';
import { flavors } from '../../../../src/lib/domain/flavors';
import { mealTypes } from '../../../../src/lib/domain/meal-types';
import { noteTypes } from '../../../../src/lib/domain/note-types';
import { units } from '../../../../src/lib/domain/units';

// Accented Spanish labels are written as unicode escapes so this file stays ASCII.
describe('Spanish labels of the domain catalogs', () => {
  it('names every difficulty level', () => {
    // Arrange
    const expected = ['Muy f\u00e1cil', 'F\u00e1cil', 'Media', 'Dif\u00edcil', 'Muy dif\u00edcil'];

    // Act
    const labels = difficultyLevels.map(
      (level) => copy.difficulty.levels[difficultyLabelKey(level)],
    );

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every note type', () => {
    // Arrange
    const expected = [
      'Importante',
      'Secreto de la abuela',
      'Puede cambiarlo',
      'Cocina segura',
      'Para guardar',
    ];

    // Act
    const labels = noteTypes.map(({ id }) => copy.noteTypes[id]);

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every equipment item', () => {
    // Arrange
    const expected = [
      'Estufa',
      'Horno',
      'Freidora de aire',
      'Parrilla',
      'Olla a presi\u00f3n',
      'Microondas',
    ];

    // Act
    const labels = equipment.map(({ id }) => copy.equipment[id]);

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every flavor', () => {
    // Arrange
    const expected = [
      'Dulce',
      'Salado',
      '\u00c1cido',
      'Amargo',
      'Umami',
      'Picante',
      'Fresco',
      'Astringente',
      'Ahumado',
      'C\u00edtrico',
      'Herb\u00e1ceo',
      'Especiado',
      'Tostado',
      'Terroso',
      'L\u00e1cteo',
      'Frutal',
      'Floral',
    ];

    // Act
    const labels = flavors.map(({ id }) => copy.flavors[id]);

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every meal type, labeling snack as Refrigerio', () => {
    // Arrange
    const expected = [
      'Desayuno',
      'Almuerzo',
      'Cena',
      'Refrigerio',
      'Acompa\u00f1amiento',
      'Ensalada',
      'Sopa',
      'Postre',
      'Bebida',
      'Pan',
      'Salsa',
    ];

    // Act
    const labels = mealTypes.map(({ id }) => copy.mealTypes[id]);

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every diet', () => {
    // Arrange
    const expected = [
      'Vegetariana',
      'Sin gluten',
      'Sin l\u00e1cteos',
      'Bajo en grasa',
      'Bajo en sodio',
      'Bajo en carbohidratos',
    ];

    // Act
    const labels = diets.map(({ id }) => copy.diets[id]);

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every unit', () => {
    // Arrange
    const expected = ['gramos', 'mililitros', 'unidad', 'pizca', 'al gusto'];

    // Act
    const labels = units.map(({ id }) => copy.units[id]);

    // Assert
    expect(labels).toEqual(expected);
  });

  it('names every cooking method', () => {
    // Arrange
    const expected = [
      'Sin cocci\u00f3n',
      'Hervido',
      'Al vapor',
      'Salteado',
      'A la plancha',
      'Frito',
      'Al horno',
      'En freidora de aire',
      'A la parrilla',
      'Guisado',
      'En olla a presi\u00f3n',
      'En microondas',
    ];

    // Act
    const labels = cookingMethods.map(({ id }) => copy.cookingMethods[id]);

    // Assert
    expect(labels).toEqual(expected);
  });
});
