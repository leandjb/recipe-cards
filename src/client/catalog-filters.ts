import { copy } from '../lib/copy/es-co.ts';
import { matches, type FilterIndexEntry } from '../lib/filters/match.ts';
import { parseSelection, serializeSelection } from '../lib/filters/query.ts';

const CHECKLIST_PREFIX = 'casa-icaco:checks:';

const readIndex = (root: Document): FilterIndexEntry[] => {
  const source = root.querySelector<HTMLScriptElement>('#recipe-index');
  if (source === null) {
    return [];
  }
  try {
    return JSON.parse(source.textContent) as FilterIndexEntry[];
  } catch {
    return [];
  }
};

const replaceUrl = (query: string): void => {
  const next = query === '' ? window.location.pathname : `${window.location.pathname}?${query}`;
  window.history.replaceState({}, '', next);
};

const cardElements = (root: Document): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>('[data-result-slug], [data-recipe-slug]'),
];

export const initCatalogFilters = (root: Document = document): void => {
  const form = root.querySelector<HTMLFormElement>('#recipe-filters');
  if (form === null) {
    return;
  }

  for (let index = 0; index < window.sessionStorage.length; index += 1) {
    const key = window.sessionStorage.key(index);
    if (key?.startsWith(CHECKLIST_PREFIX)) {
      window.sessionStorage.removeItem(key);
      index -= 1;
    }
  }

  const entries = readIndex(root);
  const inputs = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const status = root.querySelector<HTMLElement>('[role="status"]');
  const clear = root.querySelector<HTMLButtonElement>('#clear-filters');
  const empty = root.querySelector<HTMLElement>('#catalog-empty');
  const emptyClear = root.querySelector<HTMLButtonElement>('#empty-clear-filters');

  form.hidden = false;

  const urlParams = new URLSearchParams(window.location.search);
  for (const input of inputs) {
    input.checked = urlParams.getAll(input.name).includes(input.value);
  }

  const update = (): void => {
    const checkedParams = new URLSearchParams();
    for (const input of inputs) {
      if (input.checked) {
        checkedParams.append(input.name, input.value);
      }
    }
    const selection = parseSelection(checkedParams);
    let visible = 0;

    for (const card of cardElements(root)) {
      const slug = card.getAttribute('data-result-slug') ?? card.getAttribute('data-recipe-slug');
      const entry = entries.find((candidate) => candidate.slug === slug);
      const show = entry === undefined ? true : matches(entry, selection);
      card.hidden = !show;
      if (show) {
        visible += 1;
      }
    }

    if (status !== null) {
      status.textContent = `${copy.catalog.statusPrefix} ${String(visible)} ${copy.catalog.statusConnector} ${String(entries.length)} ${copy.catalog.statusUnit}`;
    }

    for (const group of ['mealTypes', 'diets', 'mainFlavors', 'equipment', 'difficulty']) {
      const count = inputs.filter(
        (input) => input.dataset['filterGroup'] === group && input.checked,
      ).length;
      const label = root.querySelector<HTMLElement>(`[data-selected-count="${group}"]`);
      if (label !== null) {
        label.textContent = String(count);
      }
    }

    const selected = inputs.some((input) => input.checked);
    if (clear !== null) {
      clear.hidden = !selected;
    }
    if (empty !== null) {
      empty.hidden = visible !== 0;
    }
    if (emptyClear !== null) {
      emptyClear.hidden = visible !== 0;
    }

    replaceUrl(serializeSelection(selection));
  };

  form.addEventListener('change', update);

  const clearSelection = (): void => {
    for (const input of inputs) {
      input.checked = false;
    }
    update();
  };

  clear?.addEventListener('click', clearSelection);
  emptyClear?.addEventListener('click', clearSelection);

  update();
};

export const initializeCatalogFilters = initCatalogFilters;
