import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { buildCategoryMap, parseCategoryLinks } from '../../../../src/tools/importer/categories';

const category = (slug: string): string =>
  readFileSync(
    join(process.cwd(), 'tests/fixtures/medlineplus/categories', `${slug}.html`),
    'utf8',
  );

describe('parseCategoryLinks', () => {
  it('lists each linked recipe slug once, without category pages', () => {
    // Arrange
    const html = category('cena');

    // Act
    const slugs = parseCategoryLinks(html);

    // Assert
    expect(slugs).toContain('pollo-con-mole');
    expect(slugs).not.toContain('cena');
    expect(slugs).not.toContain('sin-gluten');
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toHaveLength(85);
  });
});

describe('buildCategoryMap', () => {
  const pages = new Map([
    ['cena', category('cena')],
    ['sin-gluten', category('sin-gluten')],
  ]);

  it('maps a meal type page to its meal type', () => {
    // Arrange
    const slug = 'pollo-con-mole';

    // Act
    const entry = buildCategoryMap(pages).get(slug);

    // Assert
    expect(entry).toEqual({ mealTypes: ['dinner'], diets: [] });
  });

  it('lists every category of a recipe linked from two pages', () => {
    // Arrange
    const slug = 'arroz-con-pollo';

    // Act
    const entry = buildCategoryMap(pages).get(slug);

    // Assert
    expect(entry).toEqual({ mealTypes: ['dinner'], diets: ['gluten-free'] });
  });

  it('maps every recipe of both pages', () => {
    // Arrange
    const expected = new Set([
      ...parseCategoryLinks(category('cena')),
      ...parseCategoryLinks(category('sin-gluten')),
    ]);

    // Act
    const map = buildCategoryMap(pages);

    // Assert
    expect(new Set(map.keys())).toEqual(expected);
  });

  it('rejects an unknown category slug', () => {
    // Arrange
    const unknown = new Map([['meriendas', category('cena')]]);

    // Act
    const build = () => buildCategoryMap(unknown);

    // Assert
    expect(build).toThrow(/meriendas/);
  });
});
