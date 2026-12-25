# Proposal

## Why

The brand, the design system and about 238 adapted recipes exist, but nobody can see them yet. Older home cooks need two simple screens that work on any phone, tablet or computer, in any orientation:

- a catalog where they tap a few chips to find a healthy recipe;
- a recipe page they can read and follow with large text, clear steps, notes that cannot be missed, and a checklist for ingredients.

## What Changes

- **Site shell:** skip link, branded header, main area, footer with the MedlinePlus credit, safe-area padding for notched screens in landscape, and a branded `404` page. The site has a single level: no hamburger menu.
- **Catalog home page:**
  - one card per recipe: photo, title, difficulty, total time, main flavors, low-carb badge;
  - filter groups of large chips: meal type, diet (including low-carb), main flavor, `¿Qué tiene en su cocina?` (equipment, honoring alternative methods) and difficulty;
  - selections combine with OR within a group and AND across groups, and are reflected in the URL so reload and back navigation keep them;
  - a live result count, a clear-filters action and an empty state;
  - progressive enhancement: without JavaScript all recipes are listed.
- **Recipe page at `/recetas/<slug>/`:**
  - photo with credit, title, summary;
  - facts: difficulty, times, methods and alternatives, flavors, diets;
  - an origin section with a Spanish Wikipedia link;
  - an ingredient checklist for one person, kept across reloads and cleared when the cook returns to the catalog;
  - numbered steps with timed hints and typed notes, then general notes;
  - source attribution and a `Reportar un error` link that opens a pre-filled GitHub issue;
  - share metadata with the recipe photo.
- **Spanish formatting:** quantities, units, household measures and durations (for example `250 gramos de presas de pollo sin piel (2 presas medianas)`, `1 hora y 5 minutos`), with every word coming from the copy module.
- **Performance budgets as tests:** only the first row of photos loads eagerly; every image has dimensions; the recipe hero has high fetch priority; no rendition is wider than its 600 pixel source.
- **End-to-end tests of the critical flows**, run at six viewports in portrait and landscape: filtering, URL state, equipment filter, empty state, opening a recipe, checklist persistence, report link, origin link, no-JavaScript mode and the accessibility, overflow, touch-target and primary-action audits.

Depends on `add-agents-context-and-foundation`, `add-branding`, `add-design-system` and `add-yaml-recipes`.

## Capabilities

### New Capabilities

- `site-shell`: Page frame shared by every page: skip link, header, footer credit, responsive and safe-area behavior, and the not-found page.
- `recipe-catalog`: The home page catalog: recipe cards, filter groups and their semantics, URL state, result count, empty state, no-JavaScript behavior and image loading budget.
- `recipe-page`: The recipe detail page: hero photo and credit, facts, origin, ingredient checklist, steps and notes, attribution, error reporting and share metadata.

### Modified Capabilities

None.

## Impact

- **New code:**
  - `src/lib/format/` (quantity, ingredient, duration, issue URL)
  - `src/lib/filters/` (filter semantics, equipment options, URL codec)
  - `src/components/catalog/`, `src/components/recipe/`, `src/layouts/PageLayout.astro`
  - `src/client/catalog-filters.ts`, `src/client/ingredient-checklist.ts`
  - `src/pages/index.astro` (replaces the placeholder), `src/pages/recetas/[slug]/index.astro`, `src/pages/404.astro`
- **Modified code:** `src/lib/domain/` catalogs gain ASCII Spanish URL slugs; `src/lib/copy/es-co.ts` gains page copy.
- **Tests:** unit tests for formatting and filtering; integration tests for components, client controllers and build output; e2e flows.
- **Documentation:** `AGENTS.md` architecture, glossary and gotchas (URL parameters, storage keys).
- **Downstream:** `add-cooking-mode` adds the recipe page's single primary action and reuses the checklist storage.
