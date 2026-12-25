# Design

## Context

See proposal.md (Why) for the defects. The relevant current state:

- `src/pages/index.astro` renders all 238 cards as `<li data-result-slug>` items. Each one wraps `RecipeCard.astro`, whose root is `<article data-recipe-slug>`.
- `src/client/catalog-filters.ts` collects cards with `[data-result-slug], [data-recipe-slug]`, so it visits every card twice. The visible count therefore doubles, while the denominator is the index length.
- `CatalogFilters.astro` renders `#clear-filters` inside the form and `#empty-clear-filters` after the empty message. Both have the same label and the same handler, and both show at once when there is no match.
- `src/lib/filters/match.ts` checks `option.every((item) => selected.has(item))`. A no-cook recipe has the option `[]`, and `[].every(...)` is `true`, so all 53 no-cook recipes match any equipment selection. This follows the current `Equipment filter` requirement ("Recipes that need no equipment MUST always match"), which this change modifies.
- The recipe data already agrees with its text: the 22 recipes with an `air-fried` alternative are exactly the 22 that mention `freidora de aire`. The same holds for the microwave (5) and the pressure cooker (2). No recipe uses `air-fried` as a main method.
- The integration test fixture for the controller has no nested `article[data-recipe-slug]`, which is why the double count was never caught.

## Goals / Non-Goals

**Goals:**

- Keep paging logic and status wording pure and unit-tested in `src/lib/`.
- Keep the page fully usable without JavaScript and keep the current image budget (three eager photos).
- Make the e2e suite assert against the built index, so it stays correct as recipes are added.

**Non-Goals:**

- Server-side or build-time pages such as `/pagina/2/`. The catalog stays one static page.
- An "load more" or infinite scroll pattern.
- Adding new `air-fried` alternatives to oven-baked recipes. That is content work, done through the adaptation skill.
- Changing the meal type, diet, flavor or difficulty semantics.

## Decisions

### 1. Equipment match: non-empty subset

`matches()` will require `option.length > 0 && option.every(selected.has)` when the equipment selection is not empty. With no equipment selected the group still does not restrict results, so no-cook recipes keep showing in the default catalog.

Alternatives considered:

- "Uses any selected" (OR on equipment). It is simpler, but it breaks the "what you have in your kitchen" meaning of the group heading: with only `Microondas` selected it would show recipes that also need a stove.
- Keep no-cook recipes always visible. That is the reported bug.

### 2. Client-side pagination over the full DOM

The build keeps rendering every card. The controller computes the matching slugs in index order, then gives `hidden` to every card outside the current page. Pagination controls ship with `hidden` and the controller reveals them, as the form already does.

Alternatives considered:

- Rendering only 12 cards and building the rest from JSON. It would duplicate the card markup in the client and break the no-JS requirement.
- Static pages at build time. They do not combine with client-side filters.

The HTML stays the same size. The lazy-loaded photos of hidden cards are not fetched, because `hidden` cards have no layout.

### 3. Pure modules

- `src/lib/filters/pagination.ts`: `CATALOG_PAGE_SIZE = 12` and `paginate(matchCount, requestedPage, pageSize)`. It returns `{ page, pageCount, start, end }`, clamps the page into `1..pageCount`, and returns `pageCount = 1` for zero matches.
- `src/lib/filters/query.ts`: `parsePage(params)` returns a positive integer or `1`, and `serializeSelection` gains an optional page that writes `pagina` only when it is above 1. Clamping above the last page happens in `paginate`, which knows the match count.
- `src/lib/format/catalog-status.ts`: `formatCatalogStatus({ first, last, matches, total }, copy.catalog)` returns the three status forms in the spec.

A page size of 12 divides evenly into the 1-, 2-, 3- and 4-column layouts of the `auto-fill` grid (`minmax(17rem, 1fr)`), so full pages have no ragged last row. The user asked for "10 or a reasonable value".

### 4. Controller flow

```text
init: read URL -> check chips -> page = parsePage(url)
change (chip): page = 1 -> render
click Anterior/Siguiente: page +/- 1 -> render -> focus #recetas-title
clear: uncheck all, page = 1 -> render

render:
  matching = index.filter(matches)            (index order == title order)
  { page, pageCount, start, end } = paginate(matching.length, page)
  visible = matching.slice(start, end)
  for each li[data-result-slug]: hidden = !visible.has(slug)
  status = formatCatalogStatus(...)
  nav.hidden = pageCount <= 1; prev.disabled = page == 1; next.disabled = page == pageCount
  replaceState(serializeSelection(selection, page))
```

- Cards are read with `li[data-result-slug]` only. This fixes the double count.
- The `Recetas saludables` heading gets `tabindex="-1"`, so it can take focus after a page change. Scrolling follows from focus. Reduced motion is already respected globally.
- Page changes use `history.replaceState`, like chip toggles, so the back button does not have to walk through pages.

### 5. Single clear action

`#empty-clear-filters` is removed from the markup and the controller. `#clear-filters` stays inside the filter form, below the status. On phones the form sits directly above the results and the empty message. On wide screens it is in the sticky aside, so the action stays in view in both layouts. The empty message no longer needs its own button.

### 6. Pagination markup

`<nav aria-label="Páginas de recetas" hidden>` sits below the results list. It holds two secondary `Button` components (`Anterior`, `Siguiente`) and a `<p>` with `Página <n> de <m>`. It uses design tokens for spacing, and `flex-wrap` so it fits at 320 px. Copy lives in `copy.catalog.pagination`, and the text goes through the voice check.

### 7. Appliance consistency rule

A new `appliancesRule` in `src/lib/recipe/rules/appliances.ts` uses a small table of `{ method, pattern }` entries:

- `air-fried`: `/freidora de aire/i`
- `microwaved`: `/microondas/i`
- `pressure-cooked`: `/olla a presi[oó]n/i`

Methods are read from `methods ∪ alternatives[].method`.

- A step or alternative text that mentions an appliance whose method is absent gives an issue on that text path.
- A listed method with no mention in any `recipeTextFields` entry gives an issue on the method or alternative path.
- Notes are excluded from the first direction, because reheating tips can mention the microwave.

Stove, oven and grill are excluded. `fuego` and `horno` appear in almost every recipe, and `parrilla` also means an oven rack, so a text rule for them would be noisy.

## Risks / Trade-offs

- [The status wording and equipment semantics change from the current spec, so existing integration and e2e assertions fail.] → The tasks rewrite them first, as red tests, against the new spec.
- [Hidden cards still ship their HTML, so the page weight does not drop.] → This is accepted for the no-JS guarantee. Photos of hidden cards are not fetched.
- [Focus moves to the heading on a page change, which scrolls up on a long page.] → This is intended: the new results start there.
- [The appliance rule could flag future text that mentions an appliance in passing inside a step.] → The rule message names the fix: add the method or alternative, or move the remark to a note.
- [`recipe-catalog` and `recipe-content-rules` exist only as deltas in unarchived changes (`add-frontend-ui`, `add-yaml-recipes`).] → This change MUST be archived after them, so its MODIFIED blocks apply to existing requirements.
