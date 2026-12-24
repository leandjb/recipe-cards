import { describe, it, expect } from 'vitest';
import { metaContent, tagsOf, tagsWhere, textOf } from '../../helpers/html';

const HTML = [
  '<head><meta charset="utf-8"><meta name="description" content="Lead">',
  '<meta property=\'og:locale\' content=es_CO /><link rel="icon" href="/a.svg" hidden>',
  '<title>Home &middot; Site</title></head>',
  '<p class="lead"><span>Hello</span> world</p>',
].join('');

describe('html helpers', () => {
  it('reads the attributes of every tag with a name', () => {
    // Arrange
    const html = HTML;

    // Act
    const links = tagsOf(html, 'link');

    // Assert
    expect(links).toEqual([{ rel: 'icon', href: '/a.svg', hidden: '' }]);
  });

  it('filters tags by attribute values', () => {
    // Arrange
    const html = HTML;

    // Act
    const metas = tagsWhere(html, 'meta', { name: 'description' });

    // Assert
    expect(metas).toEqual([{ name: 'description', content: 'Lead' }]);
  });

  it('reads meta content by name or property with any quoting', () => {
    // Arrange
    const html = HTML;

    // Act
    const contents = [
      metaContent(html, 'name', 'description'),
      metaContent(html, 'property', 'og:locale'),
    ];

    // Assert
    expect(contents).toEqual([['Lead'], ['es_CO']]);
  });

  it('reads the text of the first element without nested tags', () => {
    // Arrange
    const html = HTML;

    // Act
    const texts = [textOf(html, 'p'), textOf(html, 'title'), textOf(html, 'h1')];

    // Assert
    expect(texts).toEqual(['Hello world', 'Home &middot; Site', undefined]);
  });
});
