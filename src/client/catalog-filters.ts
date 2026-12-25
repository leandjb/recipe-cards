import { copy } from '../lib/copy/es-co.ts';
import { matches, type FilterIndexEntry } from '../lib/filters/match.ts';
import { paginate } from '../lib/filters/pagination.ts';
import { parsePage, parseSelection, serializeSelection } from '../lib/filters/query.ts';
import { formatCatalogStatus, formatPageIndicator } from '../lib/format/catalog-status.ts';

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
  ...root.querySelectorAll<HTMLElement>('li[data-result-slug]'),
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

  const urlParams = new URLSearchParams(window.location.search);
  const entries = readIndex(root);
  const inputs = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  const status = root.querySelector<HTMLElement>('[role="status"]');
  const clear = root.querySelector<HTMLButtonElement>('#clear-filters');
  const empty = root.querySelector<HTMLElement>('#catalog-empty');
  const previous = root.querySelector<HTMLButtonElement>('#catalog-prev');
  const pagination = previous?.closest('nav') ?? null;
  const nextButton = root.querySelector<HTMLButtonElement>('#catalog-next');
  const indicator = root.querySelector<HTMLElement>('[data-page-indicator]');
  const heading = root.querySelector<HTMLElement>('#recetas-title');
  let page = parsePage(urlParams);

  form.hidden = false;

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
    const matching = entries.filter((entry) => matches(entry, selection));
    const range = paginate(matching.length, page);
    page = range.page;
    const visibleSlugs = new Set(matching.slice(range.start, range.end).map((entry) => entry.slug));

    for (const card of cardElements(root)) {
      card.hidden = !visibleSlugs.has(card.getAttribute('data-result-slug') ?? '');
    }

    if (status !== null) {
      status.textContent = formatCatalogStatus(
        {
          first: matching.length === 0 ? 0 : range.start + 1,
          last: range.end,
          matches: matching.length,
          total: entries.length,
        },
        copy.catalog,
      );
    }

    if (pagination !== null) {
      pagination.hidden = range.pageCount <= 1;
    }
    if (previous !== null) {
      previous.disabled = page <= 1;
    }
    if (nextButton !== null) {
      nextButton.disabled = page >= range.pageCount;
    }
    if (indicator !== null) {
      indicator.textContent = formatPageIndicator(page, range.pageCount, copy.catalog.pagination);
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
      empty.hidden = matching.length !== 0;
    }

    replaceUrl(serializeSelection(selection, page));
  };

  form.addEventListener('change', () => {
    page = 1;
    update();
  });

  const turnPage = (offset: number): void => {
    page += offset;
    update();
    heading?.focus();
  };

  previous?.addEventListener('click', () => {
    turnPage(-1);
  });
  nextButton?.addEventListener('click', () => {
    turnPage(1);
  });

  const clearSelection = (): void => {
    for (const input of inputs) {
      input.checked = false;
    }
    page = 1;
    update();
  };

  clear?.addEventListener('click', clearSelection);

  update();
};

export const initializeCatalogFilters = initCatalogFilters;
