# Tasks

All commands run as `docker compose run --rm app <command>`. A red task MUST end with the new tests failing for the expected reason. The next green task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act` and `// Assert`, in that order. E2E tests MUST reuse `tests/helpers/e2e/` and compute expected results from the built `#recipe-index`, never from hard-coded recipe slugs.

## 1. Equipment filter semantics

- [x] 1.1 Red: in `tests/unit/lib/filters/model.test.ts`, add AAA tests for `matches()` asserting that:
  - an entry with `equipmentOptions: [[]]` does not match `equipment: ['air-fryer']`;
  - the same entry matches when `equipment` is empty;
  - an entry with `[['oven'], ['air-fryer']]` matches `['air-fryer']`;
  - an entry with `[['stove', 'air-fryer']]` does not match `['air-fryer']` and matches `['stove', 'air-fryer']`.

  Update any existing assertion that expects a no-cook entry to match an equipment selection. Verify that `pnpm test:unit` fails only on the no-cook cases.
- [x] 1.2 Green: implement design decision 1 in `src/lib/filters/match.ts` (non-empty subset). Verify that `pnpm test:unit` passes.

## 2. Pure pagination, page parameter and status text

- [x] 2.1 Red: create `tests/unit/lib/filters/pagination.test.ts` with AAA tests for `paginate()` and `CATALOG_PAGE_SIZE`, asserting that:
  - `CATALOG_PAGE_SIZE` is 12;
  - 238 matches on page 1 give `{ page: 1, pageCount: 20, start: 0, end: 12 }`;
  - page 20 gives `start: 228, end: 238`;
  - page 999 is clamped to 20, and pages 0 and -3 are clamped to 1;
  - 0 matches give `{ page: 1, pageCount: 1, start: 0, end: 0 }`;
  - 12 matches give `pageCount: 1`, and 13 give `pageCount: 2`.

  Extend `tests/unit/lib/filters/query.test.ts`, asserting that:
  - `parsePage` returns 2 for `pagina=2`, and 1 for a missing value, `dos`, `0`, `-1` and `2.5`;
  - `serializeSelection(selection, 1)` has no `pagina`;
  - `serializeSelection(selection, 3)` ends with `pagina=3` after the filter parameters.

  Create `tests/unit/lib/format/catalog-status.test.ts`, asserting that `formatCatalogStatus` returns:
  - `Mostrando 1 a 12 de 75 recetas` for first 1, last 12, matches 75;
  - `Mostrando 73 a 75 de 75 recetas` for first 73, last 75, matches 75;
  - `Mostrando 1 de 1 receta` for one match;
  - `Mostrando 0 de 238 recetas` for no match with total 238.

  Verify that `pnpm test:unit` fails because the modules and exports do not exist.
- [x] 2.2 Green: add `src/lib/filters/pagination.ts`, `parsePage` and the optional page argument of `serializeSelection` in `src/lib/filters/query.ts`, and `src/lib/format/catalog-status.ts`. Add the copy to `copy.catalog` in `src/lib/copy/es-co.ts`:
  - `statusRangeConnector: 'a'` and `statusUnitSingular: 'receta'`;
  - `pagination.label: 'Páginas de recetas'`, `pagination.previous: 'Anterior'`, `pagination.next: 'Siguiente'`, and a page indicator rendered as `Página <n> de <m>`.

  Verify that `pnpm test:unit` passes, including `tests/unit/copy/voice-of-copy.test.ts`, and that `pnpm coverage` meets 90% lines and 85% branches on `src/lib/`.

## 3. Catalog controller and markup

- [x] 3.1 Red: rewrite the fixture in `tests/integration/catalog/catalog-filters.test.ts` to the new markup:
  - each `li[data-result-slug]` wraps an `article[data-recipe-slug]`;
  - there is no `#empty-clear-filters`;
  - a hidden pagination `nav` holds `#catalog-prev`, `#catalog-next` and `[data-page-indicator]`;
  - the index has 26 entries, of which 2 are no-cook (`equipmentOptions: [[]]`) and 1 has `[['oven'], ['air-fryer']]`;
  - an `h2#recetas-title` with `tabindex="-1"`.

  Add AAA tests asserting that:
  - on init, exactly the first 12 cards are visible, the status reads `Mostrando 1 a 12 de 26 recetas`, the nav is visible, `#catalog-prev` is disabled and the indicator reads `Página 1 de 3`;
  - clicking `#catalog-next` shows cards 13 to 24, writes `?pagina=2`, enables `#catalog-prev` and moves focus to `#recetas-title`;
  - on page 3, `#catalog-next` is disabled and the status reads `Mostrando 25 a 26 de 26 recetas`;
  - toggling a chip while on page 2 returns to page 1 and drops `pagina` from the URL;
  - loading `?pagina=999` shows page 3, and `?pagina=dos` shows page 1 with no `pagina` in the URL;
  - selecting only `cocina=freidora-de-aire` shows only the oven-or-air-fryer entry and hides both no-cook entries, and the status reads `Mostrando 1 de 1 receta`;
  - a no-match combination shows `#catalog-empty`, hides the nav, keeps exactly one visible `Quitar filtros` button, and the status reads `Mostrando 0 de 26 recetas`;
  - `#clear-filters` unchecks every chip, returns to page 1 and leaves `window.location.search` empty.

  Extend `tests/integration/catalog/components.test.ts`, asserting that the rendered `CatalogFilters` contains exactly one element with the text `Quitar filtros`, and that the pagination `nav` has the `hidden` attribute and `aria-label="Páginas de recetas"`. Verify that `pnpm test:integration` fails.
- [x] 3.2 Green: implement design decisions 2, 4, 5 and 6:
  - remove `#empty-clear-filters` from `CatalogFilters.astro`;
  - add the hidden pagination `nav` after the results list in `src/pages/index.astro`, using the `Button` component and design tokens only;
  - give `#recetas-title` `tabindex="-1"`;
  - rewrite `src/client/catalog-filters.ts` to read only `li[data-result-slug]`, page with `paginate`, write the status with `formatCatalogStatus` and keep `pagina` in the URL through `history.replaceState`.

  Verify that `pnpm build && pnpm test:integration` passes with no `[WARN]` or `[ERROR]` build line, and that `pnpm lint`, `pnpm check` and `pnpm lint:slop` pass.

## 4. Browser behavior and responsiveness

- [x] 4.1 Red: update `tests/e2e/catalog.test.ts` so that every expectation of visible cards uses the first `CATALOG_PAGE_SIZE` matching index entries. Add AAA tests asserting that:
  - on load without parameters, 12 cards are visible, they are the first 12 index entries, and the status reads `Mostrando 1 a 12 de <index length> recetas`;
  - after `Cena` and `Sin gluten`, the visible cards equal the first page of the matching entries, and the status reports the matching count;
  - with only `Freidora de aire` selected, every visible card's index entry has an equipment option that contains `air-fryer` and no empty option, while the status reports the count of `matches()` with `equipment: ['air-fryer']`;
  - clicking `Siguiente` shows the next 12 entries, puts `pagina=2` in the URL, keeps them after reload, and focuses the `Recetas saludables` heading;
  - in the empty state, `document.querySelectorAll` finds exactly one button with the text `Quitar filtros`, it is visible, and clicking it restores the first page with an empty `location.search`;
  - without JavaScript, every card is visible and the pagination `nav` is not visible.

  In `tests/e2e/responsive.test.ts`, add AAA tests over the six existing viewports for:
  - the catalog with a no-match selection, asserting with `expectTouchTargets` and `expectNoHorizontalOverflow` that the single `Quitar filtros` button is visible with a touch target of at least 48 × 48 CSS pixels;
  - the catalog on page 2, asserting the same for the pagination buttons, plus `expectNoA11yViolations`.

  Verify that `pnpm test:e2e` fails on the new assertions.
- [x] 4.2 Green: fix the markup, styles or controller until `pnpm test:e2e` passes without editing the tests written in 4.1. Verify that `pnpm test:e2e` passes.

## 5. Appliance consistency rule

- [x] 5.1 Red: create `tests/unit/lib/recipe/rules/appliances.test.ts` with AAA tests using `tests/helpers/builders/recipe`. Assert that:
  - a step that mentions `freidora de aire`, with no `air-fried` method or alternative, gives one issue on `steps.<n>.text`;
  - an `air-fried` alternative whose texts never mention `freidora de aire` gives one issue on `alternatives.<n>.method`;
  - a `microwaved` method with no `microondas` text gives one issue on `methods.<n>`;
  - `olla a presion` without the accent and `Olla a presión` capitalized are both recognized;
  - a note that says `Recaliente en el microondas` with no `microwaved` method gives no issue;
  - a consistent air-fryer alternative gives no issue.

  Add a unit test asserting that `contentRules` includes `appliancesRule`. Verify that `pnpm test:unit` fails.
- [x] 5.2 Green: implement design decision 7 in `src/lib/recipe/rules/appliances.ts`, using `.ts` relative imports, and register it in `src/lib/recipe/rules/index.ts`. Verify that `pnpm test:unit` passes and that `pnpm recipes:check` exits 0 with `0 issue(s)` on all 238 recipes. If it reports issues, fix the affected `recipe.yaml` methods or alternatives, following the `adapt-medlineplus-recipe` skill (never `photo.jpg` or `data/medlineplus/`), until it exits 0.

## 6. Documentation

- [x] 6.1 Add a glossary row to `AGENTS.md`: identifier `catalog page`, label `Página del catálogo`, definition "One group of up to 12 matching recipes shown at a time on the catalog." Also note the `pagina` parameter in the Gotchas next to the `history.replaceState` entry. Verify that `pnpm test:unit` passes, including `tests/unit/conventions/agents-md.test.ts`.

## 7. Quality gate

- [x] 7.1 Run `pnpm verify` and verify that it exits 0.

## Workflow follow-up

- Archive this change only after `add-frontend-ui` and `add-yaml-recipes`, so that its MODIFIED requirements apply to existing `recipe-catalog` requirements.
