import { describe, expect, it } from 'vitest';
import { formatCatalogStatus } from '../../../../src/lib/format/catalog-status';
import { copy } from '../../../../src/lib/copy/es-co';

describe('formatCatalogStatus', () => {
  it('shows the visible range of the matches', () => {
    // Arrange
    const range = { first: 1, last: 12, matches: 75, total: 238 };

    // Act
    const result = formatCatalogStatus(range, copy.catalog);

    // Assert
    expect(result).toBe('Mostrando 1 a 12 de 75 recetas');
  });

  it('shows the last short range', () => {
    // Arrange
    const range = { first: 73, last: 75, matches: 75, total: 238 };

    // Act
    const result = formatCatalogStatus(range, copy.catalog);

    // Assert
    expect(result).toBe('Mostrando 73 a 75 de 75 recetas');
  });

  it('uses the singular for one match', () => {
    // Arrange
    const range = { first: 1, last: 1, matches: 1, total: 238 };

    // Act
    const result = formatCatalogStatus(range, copy.catalog);

    // Assert
    expect(result).toBe('Mostrando 1 de 1 receta');
  });

  it('shows zero against the catalog total when nothing matches', () => {
    // Arrange
    const range = { first: 0, last: 0, matches: 0, total: 238 };

    // Act
    const result = formatCatalogStatus(range, copy.catalog);

    // Assert
    expect(result).toBe('Mostrando 0 de 238 recetas');
  });
});
