import { describe, it, expect } from 'vitest';
import { copy } from '../../../../src/lib/copy/es-co';

describe('es-CO copy', () => {
  it('names the brand used in the home page title', () => {
    // Arrange
    const expectedBrand = 'Casa Icaco';

    // Act
    const brand = copy.brand.name;

    // Assert
    expect(brand).toBe(expectedBrand);
  });
});
