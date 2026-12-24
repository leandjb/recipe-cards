import { describe, expect, it } from 'vitest';
import { mealTypes } from '../../../../src/lib/domain/meal-types';
import { diets } from '../../../../src/lib/domain/diets';
import { flavors, mainFlavorIds } from '../../../../src/lib/domain/flavors';
import { equipment } from '../../../../src/lib/domain/equipment';
import { difficultyLevels, difficultyUrlSlugs } from '../../../../src/lib/domain/difficulty';

const ascii = /^[\x21-\x7E]+$/u;

describe('Catalog filter URL slugs', () => {
  it('uses the D3 URL slugs and keeps every value unique and ASCII', () => {
    // Arrange
    const catalogSlugs: string[] = [];
    for (const entry of mealTypes) {
      catalogSlugs.push(entry.urlSlug);
    }
    for (const entry of diets) {
      catalogSlugs.push(entry.urlSlug);
    }
    for (const id of mainFlavorIds) {
      const entry = flavors.find((candidate) => candidate.id === id);
      if (entry !== undefined && 'urlSlug' in entry) {
        catalogSlugs.push(entry.urlSlug);
      }
    }
    for (const entry of equipment) {
      catalogSlugs.push(entry.urlSlug);
    }
    const expectedSlugs = [
      'desayuno',
      'almuerzo',
      'cena',
      'refrigerio',
      'acompanamiento',
      'ensalada',
      'sopa',
      'postre',
      'bebida',
      'pan',
      'salsa',
      'vegetariana',
      'sin-gluten',
      'sin-lacteos',
      'baja-en-grasa',
      'baja-en-sodio',
      'baja-en-carbohidratos',
      'dulce',
      'salado',
      'acido',
      'amargo',
      'umami',
      'picante',
      'estufa',
      'horno',
      'freidora-de-aire',
      'parrilla',
      'olla-a-presion',
      'microondas',
    ];

    // Act
    const slugs = catalogSlugs;
    const unique = new Set(slugs);

    // Assert
    expect(slugs).toEqual(expectedSlugs);
    expect(unique.size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(ascii.test(slug)).toBe(true);
    }
    expect(difficultyLevels.map(String)).toEqual(['1', '2', '3', '4', '5']);
    expect(difficultyUrlSlugs).toEqual(['1', '2', '3', '4', '5']);
  });
});
