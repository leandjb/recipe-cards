// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initCatalogFilters } from '../../../src/client/catalog-filters';

interface Entry {
  slug: string;
  mealTypes: string[];
  diets: string[];
  mainFlavors: string[];
  difficulty: number;
  equipmentOptions: string[][];
}

const entry = (slug: string, overrides: Partial<Entry> = {}): Entry => ({
  slug,
  mealTypes: ['dinner'],
  diets: ['gluten-free'],
  mainFlavors: ['spicy'],
  difficulty: 3,
  equipmentOptions: [['stove']],
  ...overrides,
});

const index: Entry[] = [
  ...Array.from({ length: 23 }, (_, position) => entry(`recipe-${String(position + 1)}`)),
  entry('no-cook-1', { equipmentOptions: [[]] }),
  entry('no-cook-2', { equipmentOptions: [[]] }),
  entry('oven-or-air-fryer', { equipmentOptions: [['oven'], ['air-fryer']] }),
];
const slugs = index.map((item) => item.slug);

const change = (input: HTMLInputElement | null, checked = true): void => {
  if (input) {
    input.checked = checked;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
};

const input = (name: string, value: string): HTMLInputElement | null =>
  document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`);

const statusText = (): string | undefined =>
  document.querySelector<HTMLElement>('[role="status"]')?.textContent.replace(/\s+/g, ' ').trim();

const visibleSlugs = (): string[] =>
  [...document.querySelectorAll<HTMLElement>('li[data-result-slug]')]
    .filter((card) => !card.hidden)
    .map((card) => card.getAttribute('data-result-slug') ?? '');

const nav = (): HTMLElement | null => document.querySelector<HTMLElement>('nav');
const prev = (): HTMLButtonElement | null => document.querySelector('#catalog-prev');
const next = (): HTMLButtonElement | null => document.querySelector('#catalog-next');

describe('Catalog filters', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    sessionStorage.clear();
    sessionStorage.setItem('casa-icaco:checks:recipe-1', '["1"]');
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
          <label><input type="checkbox" name="cocina" value="freidora-de-aire" data-filter-group="equipment" /> Freidora de aire</label>
        </details>
        <details>
          <summary>Dificultad <span data-selected-count="difficulty">0</span></summary>
          <label><input type="checkbox" name="dificultad" value="3" data-filter-group="difficulty" /> Media</label>
        </details>
        <p role="status" aria-live="polite">Mostrando 26 de 26 recetas</p>
        <button id="clear-filters" type="button" hidden>Quitar filtros</button>
      </form>
      <h2 id="recetas-title" tabindex="-1">Recetas saludables</h2>
      <p id="catalog-empty" hidden></p>
      <script id="recipe-index" type="application/json">${JSON.stringify(index)}</script>
      <ul>
        ${slugs
          .map(
            (slug) =>
              `<li data-result-slug="${slug}"><article data-recipe-slug="${slug}"></article></li>`,
          )
          .join('')}
      </ul>
      <nav aria-label="P\u00e1ginas de recetas" hidden>
        <button id="catalog-prev" type="button">Anterior</button>
        <p data-page-indicator></p>
        <button id="catalog-next" type="button">Siguiente</button>
      </nav>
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

    // Assert
    expect(document.querySelector<HTMLFormElement>('#recipe-filters')?.hidden).toBe(false);
    expect(input('comida', 'cena')?.checked).toBe(true);
    expect(input('dieta', 'sin-gluten')?.checked).toBe(true);
  });

  it('shows only the first page on init', () => {
    // Arrange
    // Act
    initCatalogFilters(document);

    // Assert
    expect(visibleSlugs()).toEqual(slugs.slice(0, 12));
    expect(statusText()).toBe('Mostrando 1 a 12 de 26 recetas');
    expect(nav()?.hidden).toBe(false);
    expect(prev()?.disabled).toBe(true);
    expect(next()?.disabled).toBe(false);
    expect(document.querySelector('[data-page-indicator]')?.textContent).toBe('P\u00e1gina 1 de 3');
  });

  it('moves to the next page, writes the URL and focuses the heading', () => {
    // Arrange
    initCatalogFilters(document);

    // Act
    next()?.click();

    // Assert
    expect(visibleSlugs()).toEqual(slugs.slice(12, 24));
    expect(window.location.search).toBe('?pagina=2');
    expect(prev()?.disabled).toBe(false);
    expect(document.activeElement?.id).toBe('recetas-title');
  });

  it('disables next on the last page', () => {
    // Arrange
    initCatalogFilters(document);

    // Act
    next()?.click();
    next()?.click();

    // Assert
    expect(next()?.disabled).toBe(true);
    expect(statusText()).toBe('Mostrando 25 a 26 de 26 recetas');
  });

  it('returns to page 1 when a chip changes', () => {
    // Arrange
    initCatalogFilters(document);
    next()?.click();

    // Act
    change(input('dificultad', '3'));

    // Assert
    expect(window.location.search).toBe('?dificultad=3');
    expect(visibleSlugs()).toEqual(slugs.slice(0, 12));
  });

  it('clamps or ignores the page parameter from the URL', () => {
    // Arrange
    window.history.replaceState({}, '', '/?pagina=999');

    // Act
    initCatalogFilters(document);
    const high = visibleSlugs();
    const highSearch = window.location.search;
    window.history.replaceState({}, '', '/?pagina=dos');
    initCatalogFilters(document);

    // Assert
    expect(high).toEqual(slugs.slice(24, 26));
    expect(highSearch).toBe('?pagina=3');
    expect(visibleSlugs()).toEqual(slugs.slice(0, 12));
    expect(window.location.search).toBe('');
  });

  it('matches only the entries that use the selected equipment', () => {
    // Arrange
    window.history.replaceState({}, '', '/?cocina=freidora-de-aire');

    // Act
    initCatalogFilters(document);

    // Assert
    expect(visibleSlugs()).toEqual(['oven-or-air-fryer']);
    expect(statusText()).toBe('Mostrando 1 de 1 receta');
  });

  it('shows the empty state with one clear action and no pagination', () => {
    // Arrange
    initCatalogFilters(document);

    // Act
    change(input('comida', 'desayuno'));
    const clears = [...document.querySelectorAll<HTMLButtonElement>('button')].filter(
      (button) => button.textContent.trim() === 'Quitar filtros' && !button.hidden,
    );

    // Assert
    expect(document.querySelector<HTMLElement>('#catalog-empty')?.hidden).toBe(false);
    expect(nav()?.hidden).toBe(true);
    expect(clears).toHaveLength(1);
    expect(statusText()).toBe('Mostrando 0 de 26 recetas');
  });

  it('clears every filter and returns to page 1', () => {
    // Arrange
    initCatalogFilters(document);
    change(input('comida', 'desayuno'));

    // Act
    document.querySelector<HTMLButtonElement>('#clear-filters')?.click();

    // Assert
    expect(
      [...document.querySelectorAll<HTMLInputElement>('input')].every((item) => !item.checked),
    ).toBe(true);
    expect(visibleSlugs()).toEqual(slugs.slice(0, 12));
    expect(window.location.search).toBe('');
  });

  it('removes checklist keys on load and keeps other session storage', () => {
    // Arrange
    // Act
    initCatalogFilters(document);

    // Assert
    expect(sessionStorage.getItem('casa-icaco:checks:recipe-1')).toBeNull();
    expect(sessionStorage.getItem('casa-icaco:other')).toBe('keep');
  });
});
