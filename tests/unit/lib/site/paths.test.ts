import { describe, it, expect } from 'vitest';
import { absoluteUrl, href, withBase } from '../../../../src/lib/site/paths';

const BASE = '/recipe-cards/';

describe('withBase', () => {
  it('maps the root path to the base path', () => {
    // Arrange
    const path = '/';

    // Act
    const result = withBase(path, BASE);

    // Assert
    expect(result).toBe('/recipe-cards/');
  });

  it('prefixes a nested path with the base path', () => {
    // Arrange
    const path = '/recetas/arroz/';

    // Act
    const result = withBase(path, BASE);

    // Assert
    expect(result).toBe('/recipe-cards/recetas/arroz/');
  });

  it('keeps the trailing slash of the path', () => {
    // Arrange
    const path = '/recetas/';

    // Act
    const result = withBase(path, BASE);

    // Assert
    expect(result.endsWith('/')).toBe(true);
  });

  it('leaves a path that is already prefixed unchanged', () => {
    // Arrange
    const path = '/recipe-cards/recetas/';

    // Act
    const result = withBase(path, BASE);

    // Assert
    expect(result).toBe('/recipe-cards/recetas/');
  });

  it('leaves an absolute external URL unchanged', () => {
    // Arrange
    const path = 'https://medlineplus.gov/';

    // Act
    const result = withBase(path, BASE);

    // Assert
    expect(result).toBe('https://medlineplus.gov/');
  });
});

describe('absoluteUrl', () => {
  const SITE = 'https://leandjb.github.io';

  it('joins the site origin, the base path and an internal path', () => {
    // Arrange
    const path = '/og-default.png';

    // Act
    const result = absoluteUrl(SITE, BASE, path);

    // Assert
    expect(result).toBe('https://leandjb.github.io/recipe-cards/og-default.png');
  });

  it('ignores a trailing slash on the site origin', () => {
    // Arrange
    const site = `${SITE}/`;

    // Act
    const result = absoluteUrl(site, BASE, '/');

    // Assert
    expect(result).toBe('https://leandjb.github.io/recipe-cards/');
  });

  it('leaves an external URL unchanged', () => {
    // Arrange
    const path = 'https://medlineplus.gov/foto.jpg';

    // Act
    const result = absoluteUrl(SITE, BASE, path);

    // Assert
    expect(result).toBe(path);
  });
});

describe('href', () => {
  it('passes the Astro base path from import.meta.env to withBase', () => {
    // Arrange
    const path = '/recetas/';
    const base = import.meta.env.BASE_URL;

    // Act
    const result = href(path);

    // Assert
    expect(result).toBe(withBase(path, base));
  });
});
