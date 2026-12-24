import { describe, it, expect } from 'vitest';
import { pageTitle } from '../../../../src/lib/brand/title';

describe('pageTitle', () => {
  it('builds the home title from the brand name and the slogan', () => {
    // Arrange
    const expected = 'Casa Icaco · Recetas saludables con la saz\u00f3n de las abuelas';

    // Act
    const title = pageTitle();

    // Assert
    expect(title).toBe(expected);
  });

  it('puts the page title before the brand name', () => {
    // Arrange
    const page = 'Pollo con mole';

    // Act
    const title = pageTitle(page);

    // Assert
    expect(title).toBe('Pollo con mole · Casa Icaco');
  });
});
