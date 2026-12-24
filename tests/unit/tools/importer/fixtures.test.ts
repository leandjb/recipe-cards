import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';

const fixtures = join(process.cwd(), 'tests/fixtures/medlineplus');
const read = (path: string): string => readFileSync(join(fixtures, path), 'utf8');

const JSON_LD = 'application/ld+json';
const OG_IMAGE = 'property="og:image"';

describe('MedlinePlus fixture pages', () => {
  it.each([
    ['recipes/pollo-con-mole.html', true],
    ['recipes/tarta-de-manzana.html', true],
    ['recipes/hojuelas-de-avena-remojadas-durante-la-noche-para-uno.html', true],
    ['recipes/pan-integral-rapido.html', true],
    ['recipes/barquitos-de-calabacita.html', false],
    ['recipes/pollo-en-salsa.html', false],
    ['recipes/pastel-de-polenta-con-queso.html', false],
  ])('%s has JSON-LD: %s, and a share image', (path, hasJsonLd) => {
    // Arrange
    const html = read(path);

    // Act
    const markers = { jsonLd: html.includes(JSON_LD), ogImage: html.includes(OG_IMAGE) };

    // Assert
    expect(markers).toEqual({ jsonLd: hasJsonLd, ogImage: true });
  });

  it.each([['categories/cena.html'], ['categories/sin-gluten.html']])(
    '%s links recipe pages',
    (path) => {
      // Arrange
      const html = read(path);

      // Act
      const links = html.match(
        /href="https:\/\/medlineplus\.gov\/spanish\/recetas\/[a-z0-9-]+\/"/g,
      );

      // Assert
      expect(links?.length).toBeGreaterThan(16);
    },
  );
});
