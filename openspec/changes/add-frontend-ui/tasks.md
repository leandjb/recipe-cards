# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason; the next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act`, `// Assert` and the shared builders in `tests/helpers/builders/`. E2E tests MUST reuse the helpers in `tests/helpers/e2e/` and MUST select recipes from the built JSON index instead of hard-coding slugs.

## 1. Formatting and storage helpers

- [x] 1.1 Red: write unit tests for `formatNumber()` and `formatCount()` (`2,5`; `½`; `1 ½`; `¾`; integers unchanged) and `formatIngredient()` covering every scenario of the `recipe-page` spec ingredient wording (grams with household measure, singular `gramo`, milliliters with decimals, `unit` fractions with preparation, `pinch`, `to-taste`); verify they fail
- [x] 1.2 Green: implement `src/lib/format/number.ts` and `src/lib/format/ingredient.ts`, and add the unit and connector words to the copy module; verify the tests from 1.1 pass and the copy voice test passes
- [x] 1.3 Red: write unit tests for `formatDuration()` (`1 minuto`, `45 minutos`, `1 hora`, `1 hora y 5 minutos`, `2 horas y 30 minutos`), `buildIssueUrl()` (repository, encoded title, body with the page URL) and `checklistKey()` (`casa-icaco:checks:<slug>`); verify they fail
- [x] 1.4 Green: implement `src/lib/format/duration.ts`, `src/lib/format/issue-url.ts` and `src/lib/storage/keys.ts`; verify the tests from 1.3 pass

## 2. Filtering model

- [x] 2.1 Red: write unit tests for the `urlSlug` of every meal type, diet, main flavor, equipment item and difficulty level (unique per catalog, ASCII, values from design D3); verify they fail
- [x] 2.2 Green: add `urlSlug` to the domain catalogs; verify the tests from 2.1 pass
- [x] 2.3 Red: write unit tests for `equipmentOptions()` (base set; alternative swap; `no-cook` gives an empty set), `matches()` (OR within groups, AND across groups, empty groups ignored, equipment subset rule with the air-fryer scenario and the microwave-only scenario from the spec) and `buildFilterIndex()`; verify they fail
- [x] 2.4 Green: implement `src/lib/filters/equipment.ts`, `match.ts` and `index.ts`; verify the tests from 2.3 pass
- [x] 2.5 Red: write unit tests for `parseSelection()` and `serializeSelection()` (round trip; parameter names `comida`, `dieta`, `sabor`, `cocina`, `dificultad`; unknown values ignored; empty selection gives an empty query); verify they fail
- [x] 2.6 Green: implement `src/lib/filters/query.ts`; verify the tests from 2.5 pass

## 3. Page frame

- [x] 3.1 Red: write Container API tests for `PageLayout.astro` (skip link `Saltar al contenido` targeting `#main-content`, header, footer credit link, viewport meta with `viewport-fit=cover` and no zoom limits) and a build-output test asserting that the built CSS defines `--safe-left`, `--safe-right`, `--safe-top` and `--safe-bottom` with `env(safe-area-inset-*` fallbacks; verify they fail
- [x] 3.2 Green: implement `PageLayout.astro` per design D1; verify the tests from 3.1 pass
- [x] 3.3 Red: write `tests/e2e/not-found.test.ts` (unknown path shows the message and the single primary `Volver a las recetas` button that leads home; audits pass); verify it fails
- [x] 3.4 Green: implement `src/pages/404.astro`; verify the test from 3.3 passes

## 4. Catalog page

- [x] 4.1 Red: write Container API tests for `RecipeCard.astro` (stretched title link to the base-aware recipe URL, photo with dimensions, difficulty, duration, main flavors joined by ` · `, low-carb badge only when applicable) and for the catalog filter form (five groups with headings and chips, meal type group open, form `hidden` by default, JSON index present); verify they fail
- [x] 4.2 Green: implement `src/components/catalog/` and the new `src/pages/index.astro` per design D4; verify the tests from 4.1 pass
- [x] 4.3 Red: write `happy-dom` integration tests for `src/client/catalog-filters.ts` (removes `hidden` from the form; restores selection from the URL; toggling chips hides non-matching cards; live region text `Mostrando <n> de <total> recetas`; group selected counts; `history.replaceState` with the serialized query; `Quitar filtros` resets; empty state shown at zero; `casa-icaco:checks:*` keys removed on load); verify they fail
- [x] 4.4 Green: implement `catalog-filters.ts` and load it from the page; verify the tests from 4.3 pass
- [x] 4.5 Red: write build-output tests for the home image budget (exactly three eager card images, the rest lazy, width and height on all, no `srcset` candidate above `600w`); verify they fail if the budget is not yet met, then green by adjusting `RecipeCard` loading props; verify they pass

## 5. Recipe page

- [x] 5.1 Red: write Container API tests for `RecipeHero` (alternative text, `fetchpriority="high"`, eager, credit caption), `RecipeFacts` (scenario from the spec), `RecipeOrigin` (present with the Wikipedia link attributes and new-tab notice; absent without origin), `IngredientChecklist` (title `Ingredientes para 1 persona`, formatted labels, ids), `RecipeSteps` (ordered list, duration hint, step note with its label), `RecipeNotes` and `SourceAttribution` (MedlinePlus, author, source link, report link from `buildIssueUrl()`); verify they fail
- [x] 5.2 Green: implement `src/components/recipe/` per design D5; verify the tests from 5.1 pass
- [x] 5.3 Red: write `happy-dom` integration tests for `src/client/ingredient-checklist.ts` (restore checked ids from `sessionStorage`; persist on change under `checklistKey(slug)`; tolerate malformed stored JSON by starting empty); verify they fail
- [x] 5.4 Green: implement `ingredient-checklist.ts`; verify the tests from 5.3 pass
- [x] 5.5 Red: write build-output tests for recipe pages (document title `<title> · Casa Icaco`, description equals summary, absolute JPEG `og:image` at most 600 px wide, `og:type` `article`, hero attributes); verify they fail
- [x] 5.6 Green: implement `src/pages/recetas/[slug]/index.astro` with `getStaticPaths()`, `SeoHead` props and `getImage()` for the share rendition; verify `pnpm build && pnpm test:integration` passes

## 6. Critical end-to-end flows

- [x] 6.1 Red: write `tests/e2e/catalog.test.ts`:
  - the card count equals the index size;
  - `Cena` plus `Sin gluten` shows only matching recipes, writes `comida=cena&dieta=sin-gluten` and survives a reload;
  - the microwave-only equipment selection shows only compatible recipes;
  - a zero-result combination shows the empty state;
  - `Quitar filtros` restores everything and clears the URL;
  - back navigation from a recipe restores the selection;
  - with JavaScript disabled, every card is visible and no filter group is visible.

  Verify it fails before task 4.4 is wired, then passes.
- [x] 6.2 Red: write `tests/e2e/recipe.test.ts`:
  - opening a card leads to its page with the right heading;
  - two checked ingredients survive a reload and are cleared after visiting the home page;
  - the report link matches the spec;
  - the origin link (on a recipe with origin, found in the index) has the new-tab attributes.

  Verify it fails before task 5.4 is wired, then passes.
- [x] 6.3 Add `tests/e2e/responsive.test.ts`, running on the home page, one recipe page and the not-found page at 320 × 568, 390 × 844, 844 × 390, 768 × 1024, 1024 × 768 and 1440 × 900:
  - the accessibility audit, no horizontal overflow, touch targets and at most one primary action;
  - interactive elements inside the viewport;
  - with a 44 px left safe-area inset injected at 844 × 390, no interactive element in the leftmost 44 px.

  Verify `pnpm test:e2e` passes.

## 7. Documentation and gate

- [x] 7.1 Update `AGENTS.md`:
  - glossary rows: catalog, filter group, equipment option, URL selection parameters, ingredient checklist, share rendition;
  - architecture rows: `src/lib/format/`, `src/lib/filters/`, `src/lib/storage/`, `src/components/catalog/`, `src/components/recipe/`, `src/client/`, `src/pages/recetas/`;
  - gotchas: `replaceState` for filters, the `casa-icaco:checks:` prefix, the safe-area custom properties for tests.

  Verify the `AGENTS.md` integrity test passes.
- [x] 7.2 Run the full gate, including the AI-look detector over the new components; verify `docker compose run --rm app pnpm verify` exits 0

## Workflow follow-up

- Archive this change after it is merged.
