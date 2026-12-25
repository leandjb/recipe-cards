# Proposal

## Why

The home catalog has three visible defects: two `Quitar filtros` buttons can show at the same time, the result count reads `Mostrando 476 de 238 recetas` because every card is counted twice, and selecting only `Freidora de aire` shows 75 recipes, 53 of which are no-cook recipes that do not use an air fryer. The page also reveals all 238 cards at once, which makes the list long to scan for older cooks.

## What Changes

- Keep a single `Quitar filtros` action (`#clear-filters`) and remove the duplicate `#empty-clear-filters` button. The remaining action MUST be visible in the empty state and keep a 48 px touch target at every audited viewport.
- Count each recipe card once: the client controller MUST read only the `[data-result-slug]` list items, not the nested `article[data-recipe-slug]`.
- Add client-side pagination of the catalog with 12 cards per page, previous and next buttons, a `Página <n> de <m>` indicator and a `pagina` URL parameter. Filters MUST apply to the whole catalog and reset to page 1. Without JavaScript every card stays visible.
- **BREAKING** (behavior): change the status text to describe the visible range of the matching recipes, for example `Mostrando 1 a 12 de 75 recetas`. Numbers MUST never exceed the number of matching recipes.
- **BREAKING** (behavior): change the equipment filter so that a recipe matches only when one of its equipment options is a non-empty subset of the selection. Recipes that need no equipment MUST no longer match an equipment selection; they still show when no equipment chip is selected.
- Add a recipe content rule that keeps recipe text and the cooking-method data in sync for the air fryer, the microwave and the pressure cooker, so the equipment filter stays accurate as recipes change.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `recipe-catalog`: equipment filter semantics, result count wording and range, a single clear action, the empty state, and new catalog pagination.
- `recipe-content-rules`: new appliance consistency rule between recipe text and methods or alternatives.

## Impact

- Code: `src/components/catalog/CatalogFilters.astro`, `src/pages/index.astro`, `src/client/catalog-filters.ts`, `src/lib/filters/match.ts`, `src/lib/filters/query.ts`, a new `src/lib/filters/pagination.ts`, a new `src/lib/format/catalog-status.ts`, `src/lib/copy/es-co.ts`, a new `src/lib/recipe/rules/appliances.ts` and `src/lib/recipe/rules/index.ts`.
- Tests: `tests/unit/lib/filters/`, `tests/unit/lib/format/`, `tests/unit/lib/recipe/rules/`, `tests/integration/catalog/catalog-filters.test.ts`, `tests/e2e/catalog.test.ts` and `tests/e2e/responsive.test.ts`.
- Docs: the AGENTS.md glossary gains the catalog page term.
- Content: no recipe file is expected to change; today the 22 air fryer, 5 microwave and 2 pressure cooker recipes already agree with their text. The new rule guards future edits.
- No new dependency.
