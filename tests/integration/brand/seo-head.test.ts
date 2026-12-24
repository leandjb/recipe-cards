import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, it, expect } from 'vitest';
import SeoHead from '../../../src/components/brand/SeoHead.astro';
import { pageTitle } from '../../../src/lib/brand/title';
import { copy } from '../../../src/lib/copy/es-co';
import { metaContent, tagsOf, tagsWhere, textOf } from '../../helpers/html';

const SITE_URL = 'https://leandjb.github.io/recipe-cards/';

interface SeoHeadProps {
  readonly title?: string;
  readonly description?: string;
  readonly image?: string;
  readonly canonicalPath: string;
}

const render = async (props: SeoHeadProps): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(SeoHead, { props: { ...props } });
};

describe('SeoHead', () => {
  it('builds the document title with pageTitle()', async () => {
    // Arrange
    const props = { title: 'Arroz con pollo', canonicalPath: '/recetas/arroz/' };

    // Act
    const html = await render(props);

    // Assert
    expect(textOf(html, 'title')).toBe(pageTitle('Arroz con pollo'));
    expect(metaContent(html, 'property', 'og:title')).toEqual([pageTitle('Arroz con pollo')]);
  });

  it('uses the home title and the slogan as description by default', async () => {
    // Arrange
    const props = { canonicalPath: '/' };

    // Act
    const html = await render(props);

    // Assert
    expect(textOf(html, 'title')).toBe(pageTitle());
    expect(metaContent(html, 'name', 'description')).toEqual([copy.brand.slogan]);
    expect(metaContent(html, 'property', 'og:description')).toEqual([copy.brand.slogan]);
  });

  it('keeps a page description when given', async () => {
    // Arrange
    const props = { description: 'A page description.', canonicalPath: '/' };

    // Act
    const html = await render(props);

    // Assert
    expect(metaContent(html, 'name', 'description')).toEqual(['A page description.']);
  });

  it('declares the default share image as an absolute URL', async () => {
    // Arrange
    const props = { canonicalPath: '/' };

    // Act
    const html = await render(props);

    // Assert
    expect(metaContent(html, 'property', 'og:image')).toEqual([`${SITE_URL}og-default.png`]);
    expect(metaContent(html, 'name', 'twitter:card')).toEqual(['summary_large_image']);
  });

  it('declares a page share image as an absolute URL', async () => {
    // Arrange
    const props = { image: '/fotos/arroz.jpg', canonicalPath: '/' };

    // Act
    const html = await render(props);

    // Assert
    expect(metaContent(html, 'property', 'og:image')).toEqual([`${SITE_URL}fotos/arroz.jpg`]);
  });

  it('declares the site name, type and es_CO locale', async () => {
    // Arrange
    const props = { canonicalPath: '/' };

    // Act
    const html = await render(props);

    // Assert
    expect(metaContent(html, 'property', 'og:site_name')).toEqual([copy.brand.name]);
    expect(metaContent(html, 'property', 'og:type')).toEqual(['website']);
    expect(metaContent(html, 'property', 'og:locale')).toEqual(['es_CO']);
  });

  it('links the absolute canonical URL', async () => {
    // Arrange
    const props = { canonicalPath: '/recetas/arroz/' };

    // Act
    const html = await render(props);

    // Assert
    expect(tagsWhere(html, 'link', { rel: 'canonical' })).toEqual([
      { rel: 'canonical', href: `${SITE_URL}recetas/arroz/` },
    ]);
    expect(metaContent(html, 'property', 'og:url')).toEqual([`${SITE_URL}recetas/arroz/`]);
  });

  it('links the SVG favicon, the PNG favicon and the touch icon', async () => {
    // Arrange
    const props = { canonicalPath: '/' };

    // Act
    const icons = tagsOf(await render(props), 'link')
      .filter((link) => link['rel'] !== 'canonical')
      .map((link) => [link['rel'], link['href']]);

    // Assert
    expect(icons).toEqual([
      ['icon', '/recipe-cards/favicon.svg'],
      ['icon', '/recipe-cards/favicon-32.png'],
      ['apple-touch-icon', '/recipe-cards/apple-touch-icon.png'],
    ]);
  });

  it('declares the light color scheme and the harina theme color', async () => {
    // Arrange
    const props = { canonicalPath: '/' };

    // Act
    const html = await render(props);

    // Assert
    expect(metaContent(html, 'name', 'color-scheme')).toEqual(['light']);
    expect(metaContent(html, 'name', 'theme-color')).toEqual(['#FAF6EF']);
  });
});
