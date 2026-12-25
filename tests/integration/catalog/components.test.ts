import { describe, expect, it } from 'vitest';
import RecipeCard from '../../../src/components/catalog/RecipeCard.astro';
import CatalogFilters from '../../../src/components/catalog/CatalogFilters.astro';
import CatalogPagination from '../../../src/components/catalog/CatalogPagination.astro';
import { buildRecipe } from '../../helpers/builders/recipe';
import { tagsOf, tagsWhere } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

describe('RecipeCard', () => {
  it('renders the title link, photo, facts and low-carb badge', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(RecipeCard, {
      props: {
        recipe,
        slug: 'pollo-con-mole',
        eager: true,
      },
    });
    const titleLinks = tagsWhere(html, 'a', {
      href: '/recipe-cards/recetas/pollo-con-mole/',
    });
    const images = tagsOf(html, 'img');

    // Assert
    expect(titleLinks).toHaveLength(1);
    expect(titleLinks[0]?.['aria-label']).toBe(recipe.title);
    expect(images).toHaveLength(1);
    expect(images[0]?.['width']).toBe('600');
    expect(images[0]?.['height']).toBe('315');
    expect(images[0]?.['loading']).toBe('eager');
    expect(html).toContain('Media');
    expect(html).toContain('1 hora y 5 minutos');
    expect(html).toContain('Salado');
    expect(html).toContain('Umami');
    expect(html).toContain('Bajo en carbohidratos');
  });
});

describe('CatalogFilters', () => {
  it('renders five groups and the hidden JSON index', async () => {
    // Arrange
    const indexJson = '[{"slug":"pollo-con-mole"}]';

    // Act
    const html = await renderComponent(CatalogFilters, {
      props: { indexJson },
    });
    const forms = tagsOf(html, 'form');
    const details = tagsOf(html, 'details');
    const jsonScripts = tagsWhere(html, 'script', {
      type: 'application/json',
      id: 'recipe-index',
    });

    // Assert
    expect(forms).toHaveLength(1);
    expect(forms[0]?.['hidden']).toBe('');
    expect(details).toHaveLength(5);
    expect(html).toContain('Tipo de comida');
    expect(html).toContain('Dieta');
    expect(html).toContain('Sabor');
    expect(html).toContain('\u00bfQu\u00e9 tiene en su cocina?');
    expect(html).toContain('Dificultad');
    expect(details[0]?.['open']).toBe('');
    expect(jsonScripts).toHaveLength(1);
  });

  it('renders a single clear action', async () => {
    // Arrange
    const indexJson = '[]';

    // Act
    const html = await renderComponent(CatalogFilters, { props: { indexJson } });
    const occurrences = html.split('Quitar filtros').length - 1;

    // Assert
    expect(occurrences).toBe(1);
    expect(tagsWhere(html, 'button', { id: 'empty-clear-filters' })).toHaveLength(0);
  });
});

describe('CatalogPagination', () => {
  it('renders a hidden labelled nav with both buttons and the indicator', async () => {
    // Arrange
    // Act
    const html = await renderComponent(CatalogPagination, { props: {} });
    const navs = tagsOf(html, 'nav');

    // Assert
    expect(navs).toHaveLength(1);
    expect(navs[0]?.['hidden']).toBe('');
    expect(navs[0]?.['aria-label']).toBe('P\u00e1ginas de recetas');
    expect(tagsWhere(html, 'button', { id: 'catalog-prev' })).toHaveLength(1);
    expect(tagsWhere(html, 'button', { id: 'catalog-next' })).toHaveLength(1);
    expect(html).toContain('data-page-indicator');
  });
});
