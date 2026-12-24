// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initCatalogFilters } from '../../../src/client/catalog-filters';
import { copy } from '../../../src/lib/copy/es-co';

const index = [
  {
    slug: 'dinner-gluten',
    mealTypes: ['dinner'],
    diets: ['gluten-free'],
    mainFlavors: ['spicy'],
    difficulty: 3,
    equipmentOptions: [['stove']],
  },
  {
    slug: 'breakfast',
    mealTypes: ['breakfast'],
    diets: ['vegetarian'],
    mainFlavors: ['sweet'],
    difficulty: 1,
    equipmentOptions: [],
  },
];

describe('Catalog filters', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    sessionStorage.clear();
    sessionStorage.setItem('casa-icaco:checks:dinner-gluten', '["1"]');
    sessionStorage.setItem('casa-icaco:other', 'keep');
    document.body.innerHTML = `
      <form id="recipe-filters" hidden>
        <details open>
          <summary>Tipo de comida <span data-selected-count="mealTypes">0</span></summary>
          <label><input type="checkbox" name="comida" value="cena" data-filter-group="mealTypes" /> Cena</label>
          <label><input type="checkbox" name="comida" value="desayuno" data-filter-group="mealTypes" /> Desayuno</label>
        </details>
        <details>
          <summary>Dieta <span data-selected-count="diets">0</span></summary>
          <label><input type="checkbox" name="dieta" value="sin-gluten" data-filter-group="diets" /> Sin gluten</label>
        </details>
        <details>
          <summary>Sabor <span data-selected-count="mainFlavors">0</span></summary>
          <label><input type="checkbox" name="sabor" value="picante" data-filter-group="mainFlavors" /> Picante</label>
        </details>
        <details>
          <summary>Cocina <span data-selected-count="equipment">0</span></summary>
          <label><input type="checkbox" name="cocina" value="estufa" data-filter-group="equipment" /> Estufa</label>
        </details>
        <details>
          <summary>Dificultad <span data-selected-count="difficulty">0</span></summary>
          <label><input type="checkbox" name="dificultad" value="3" data-filter-group="difficulty" /> Media</label>
        </details>
        <p role="status" aria-live="polite">Mostrando 2 de 2 recetas</p>
        <button id="clear-filters" type="button" hidden>Quitar filtros</button>
      </form>
      <p id="catalog-empty" hidden></p>
      <button id="empty-clear-filters" type="button" hidden>Quitar filtros</button>
      <script id="recipe-index" type="application/json">${JSON.stringify(index)}</script>
      <ul>
        <li data-result-slug="dinner-gluten"></li>
        <li data-result-slug="breakfast"></li>
      </ul>
    `;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reveals the form and restores URL selection', () => {
    // Arrange
    window.history.replaceState({}, '', '/?comida=cena&dieta=sin-gluten');

    // Act
    initCatalogFilters(document);
    const form = document.querySelector<HTMLFormElement>('#recipe-filters');
    const dinner = document.querySelector<HTMLInputElement>('input[name="comida"][value="cena"]');
    const gluten = document.querySelector<HTMLInputElement>(
      'input[name="dieta"][value="sin-gluten"]',
    );

    // Assert
    expect(form?.hidden).toBe(false);
    expect(dinner?.checked).toBe(true);
    expect(gluten?.checked).toBe(true);
  });

  it('filters cards, updates counts and serializes the URL', () => {
    // Arrange
    initCatalogFilters(document);
    const dinner = document.querySelector<HTMLInputElement>('input[name="comida"][value="cena"]');
    const gluten = document.querySelector<HTMLInputElement>(
      'input[name="dieta"][value="sin-gluten"]',
    );

    // Act
    if (dinner) {
      dinner.checked = true;
      dinner.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (gluten) {
      gluten.checked = true;
      gluten.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const first = document.querySelector<HTMLElement>('li[data-result-slug="dinner-gluten"]');
    const second = document.querySelector<HTMLElement>('li[data-result-slug="breakfast"]');
    const status = document.querySelector<HTMLElement>('[role="status"]');

    // Assert
    expect(first?.hidden).toBe(false);
    expect(second?.hidden).toBe(true);
    expect(status?.textContent.replace(/\s+/g, ' ').trim()).toBe(
      `${copy.catalog.statusPrefix} 1 ${copy.catalog.statusConnector} 2 ${copy.catalog.statusUnit}`,
    );
    expect(window.location.search).toBe('?comida=cena&dieta=sin-gluten');
  });

  it('shows the empty state and clears all filters', () => {
    // Arrange
    initCatalogFilters(document);
    const breakfast = document.querySelector<HTMLInputElement>(
      'input[name="comida"][value="desayuno"]',
    );
    const gluten = document.querySelector<HTMLInputElement>(
      'input[name="dieta"][value="sin-gluten"]',
    );

    // Act
    if (breakfast) {
      breakfast.checked = true;
      breakfast.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (gluten) {
      gluten.checked = true;
      gluten.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const cards = [...document.querySelectorAll<HTMLElement>('li[data-result-slug]')];
    const empty = document.querySelector<HTMLElement>('#catalog-empty');
    const emptyClear = document.querySelector<HTMLButtonElement>('#empty-clear-filters');
    const clear = document.querySelector<HTMLButtonElement>('#clear-filters');
    const status = document.querySelector<HTMLElement>('[role="status"]');
    const emptyHiddenBeforeClear = empty?.hidden;
    const statusBeforeClear = status?.textContent.replace(/\s+/g, ' ').trim();
    if (clear) {
      clear.click();
    }

    // Assert
    expect(emptyHiddenBeforeClear).toBe(false);
    expect(statusBeforeClear).toBe(
      `${copy.catalog.statusPrefix} 0 ${copy.catalog.statusConnector} 2 ${copy.catalog.statusUnit}`,
    );
    expect(cards.every((card) => card.hidden)).toBe(false);
    expect(empty?.hidden).toBe(true);
    expect(emptyClear?.hidden).toBe(true);
    expect(window.location.search).toBe('');
  });

  it('removes checklist keys on load and keeps other session storage', () => {
    // Arrange
    // Act
    initCatalogFilters(document);

    // Assert
    expect(sessionStorage.getItem('casa-icaco:checks:dinner-gluten')).toBeNull();
    expect(sessionStorage.getItem('casa-icaco:other')).toBe('keep');
  });
});
