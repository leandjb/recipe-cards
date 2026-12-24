import { describe, expect, it } from 'vitest';
import PageLayout from '../../../src/layouts/PageLayout.astro';
import { tagsOf, tagsWhere, textOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

describe('PageLayout', () => {
  it('renders the skip link, header, main and footer credit', async () => {
    // Arrange
    const render = (): Promise<string> =>
      renderComponent(PageLayout, {
        props: { title: 'Inicio' },
        slots: { default: '<h1>Contenido</h1>' },
      });

    // Act
    const html = await render();
    const skipLinks = tagsWhere(html, 'a', { href: '#main-content' });
    const mains = tagsOf(html, 'main');
    const footers = tagsOf(html, 'footer');
    const footerLinks = tagsWhere(html, 'a', {
      href: 'https://medlineplus.gov/spanish/recetas/',
    });

    // Assert
    expect(textOf(html, 'a')).not.toBe('');
    expect(skipLinks).toHaveLength(1);
    expect(skipLinks[0]?.['class']).toContain('skip-link');
    expect(mains).toHaveLength(1);
    expect(mains[0]?.['id']).toBe('main-content');
    expect(mains[0]?.['tabindex']).toBe('-1');
    expect(tagsOf(html, 'header')).toHaveLength(1);
    expect(footers).toHaveLength(1);
    expect(footerLinks).toHaveLength(1);
    expect(html).toContain('Fuente: MedlinePlus, Biblioteca Nacional de Medicina');
  });

  it('renders the skip link before the header in document order', async () => {
    // Arrange
    const html = await renderComponent(PageLayout, {
      props: { title: 'Inicio' },
      slots: { default: '<p>Contenido</p>' },
    });

    // Act
    const skipLinkAt = html.indexOf('href="#main-content"');
    const headerAt = html.indexOf('<header');

    // Assert
    expect(skipLinkAt).toBeGreaterThanOrEqual(0);
    expect(headerAt).toBeGreaterThan(skipLinkAt);
  });

  it('allows zoom and declares the cover viewport', async () => {
    // Arrange
    const props = { title: 'Inicio' };

    // Act
    const html = await renderComponent(PageLayout, {
      props,
      slots: { default: '<p>Contenido</p>' },
    });
    const viewport = tagsWhere(html, 'meta', { name: 'viewport' });

    // Assert
    expect(viewport).toHaveLength(1);
    expect(viewport[0]?.['content']).toContain('viewport-fit=cover');
    expect(viewport[0]?.['content']).not.toContain('user-scalable=no');
    expect(viewport[0]?.['content']).not.toMatch(/maximum-scale=(?:[1-4](?:\.|$))/u);
  });

  it('renders the intro slot inside main, before the content column', async () => {
    // Arrange
    const render = (): Promise<string> =>
      renderComponent(PageLayout, {
        props: { title: 'Inicio' },
        slots: { intro: '<h1>Introduccion</h1>', default: '<p>Contenido</p>' },
      });

    // Act
    const html = await render();
    const mainAt = html.indexOf('<main');
    const introAt = html.indexOf('Introduccion');
    const columnAt = html.indexOf('page-content');
    const contentAt = html.indexOf('Contenido');
    const mainEndAt = html.indexOf('</main>');

    // Assert
    expect(mainAt).toBeGreaterThanOrEqual(0);
    expect(introAt).toBeGreaterThan(mainAt);
    expect(columnAt).toBeGreaterThan(introAt);
    expect(contentAt).toBeGreaterThan(columnAt);
    expect(mainEndAt).toBeGreaterThan(contentAt);
  });

  it('renders no intro band when the intro slot is empty', async () => {
    // Arrange
    const render = (): Promise<string> =>
      renderComponent(PageLayout, {
        props: { title: 'Inicio' },
        slots: { default: '<p>Contenido</p>' },
      });

    // Act
    const html = await render();

    // Assert
    expect(html).not.toContain('page-intro');
  });

  it('shows the brand name before the credit in the footer', async () => {
    // Arrange
    const render = (): Promise<string> =>
      renderComponent(PageLayout, {
        props: { title: 'Inicio' },
        slots: { default: '<p>Contenido</p>' },
      });

    // Act
    const html = await render();
    const footer = html.slice(html.indexOf('<footer'));
    const nameAt = footer.indexOf('Casa Icaco');
    const creditAt = footer.indexOf('Fuente: MedlinePlus');

    // Assert
    expect(nameAt).toBeGreaterThanOrEqual(0);
    expect(creditAt).toBeGreaterThan(nameAt);
  });
});
