import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, it, expect } from 'vitest';
import BrandHeader from '../../../src/components/brand/BrandHeader.astro';
import { copy } from '../../../src/lib/copy/es-co';
import { tagsOf, tagsWhere, textOf } from '../../helpers/html';

const render = async (current?: 'recipes'): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(BrandHeader, { props: { current } });
};

describe('BrandHeader', () => {
  it('renders a navigation landmark named Principal inside the header', async () => {
    // Arrange
    const html = await render();

    // Act
    const navs = tagsWhere(html, 'nav', { 'aria-label': copy.nav.label });
    const headerStart = html.indexOf('<header');
    const navStart = html.indexOf('<nav');

    // Assert
    expect(navs).toHaveLength(1);
    expect(headerStart).toBeGreaterThanOrEqual(0);
    expect(navStart).toBeGreaterThan(headerStart);
  });

  it('has exactly two links: the home link and the Recetas link', async () => {
    // Arrange
    const html = await render();

    // Act
    const links = tagsOf(html, 'a');

    // Assert
    expect(links).toHaveLength(2);
  });

  it('links home with the accessible name and the brand name, marked by an aria-hidden mark', async () => {
    // Arrange
    const html = await render();

    // Act
    const [home] = tagsWhere(html, 'a', { 'aria-label': copy.brand.homeLinkLabel });
    const marks = tagsOf(html, 'svg');

    // Assert
    expect(home?.['href']).toBe('/recipe-cards/');
    expect(textOf(html, 'span')).toContain(copy.brand.name);
    expect(marks).toHaveLength(1);
    expect(marks[0]?.['aria-hidden']).toBe('true');
  });

  it('links to the catalog section with the Recetas label', async () => {
    // Arrange
    const html = await render();

    // Act
    const [recipes] = tagsWhere(html, 'a', { href: '/recipe-cards/#recetas' });

    // Assert
    expect(recipes).toBeDefined();
    expect(html).toContain(`>${copy.nav.recipes}<`);
  });

  it('does not show the slogan in the header', async () => {
    // Arrange
    const html = await render();

    // Act
    const containsSlogan = html.includes(copy.brand.slogan);

    // Assert
    expect(containsSlogan).toBe(false);
  });

  it('marks the Recetas link as the current page when the current section is recipes', async () => {
    // Arrange
    const html = await render('recipes');

    // Act
    const [recipes] = tagsWhere(html, 'a', { href: '/recipe-cards/#recetas' });

    // Assert
    expect(recipes?.['aria-current']).toBe('page');
  });

  it('marks no link as current when no current section is given', async () => {
    // Arrange
    const html = await render();

    // Act
    const current = tagsOf(html, 'a').filter((link) => 'aria-current' in link);

    // Assert
    expect(current).toEqual([]);
  });
});
