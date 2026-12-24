import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, it, expect } from 'vitest';
import BrandHeader from '../../../src/components/brand/BrandHeader.astro';
import { copy } from '../../../src/lib/copy/es-co';
import { tagsOf, tagsWhere } from '../../helpers/html';

const render = async (): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(BrandHeader);
};

describe('BrandHeader', () => {
  it('shows the brand name and the slogan from the copy module', async () => {
    // Arrange
    const expected = [copy.brand.name, copy.brand.slogan];

    // Act
    const html = await render();

    // Assert
    for (const text of expected) {
      expect(html).toContain(`>${text}<`);
    }
  });

  it('links home with the accessible name from the copy module', async () => {
    // Arrange
    const label = copy.brand.homeLinkLabel;

    // Act
    const links = tagsWhere(await render(), 'a', { 'aria-label': label });

    // Assert
    expect(links).toHaveLength(1);
    expect(links[0]?.['href']).toBe('/recipe-cards/');
  });

  it('hides the brand mark from assistive technology', async () => {
    // Arrange
    const html = await render();

    // Act
    const marks = tagsOf(html, 'svg');

    // Assert
    expect(marks).toHaveLength(1);
    expect(marks[0]?.['aria-hidden']).toBe('true');
  });
});
