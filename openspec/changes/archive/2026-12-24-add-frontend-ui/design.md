# Design

## Context

See `proposal.md` for motivation. Available from earlier changes:

- **Foundation:** base-aware `href()`; e2e helpers (`openPage`, accessibility, overflow); the placeholder `src/pages/index.astro`.
- **Branding:** `BrandHeader`, `SeoHead`, `pageTitle()`, `absoluteUrl()`, the voice checker on copy.
- **Design system:** tokens with `compact-height`; components `Button`, `CheckboxChip`, `Checkbox`, `Note`, `DifficultyRating`, `CookingMethod`, `Icon`; e2e helpers for touch targets, focus ring and one primary action; domain catalogs for difficulty, notes, methods and equipment.
- **Recipes:** a content collection of about 238 validated recipes with 600 × 315 photos, plus catalogs for flavors, meal types, diets and units.

Users are older home cooks, mostly on phones, often in landscape on a kitchen counter. The site is static on GitHub Pages: no server-side filtering.

## Goals / Non-Goals

**Goals:**

- All decisions with logic (filtering, equipment options, URL state, Spanish wording) are pure functions in `src/lib/` with unit tests. Browser scripts only wire DOM events to them.
- Pages are fully usable without JavaScript, except filtering.
- Responsive behavior and performance are asserted by tests at fixed viewports and on the build output.

**Non-Goals:**

- No text search, favorites, servings scaling, dark mode or origin filter (explicit user decisions or YAGNI).
- No cooking mode; `add-cooking-mode` adds it and the recipe page's primary button.
- No client framework: plain TypeScript modules loaded by Astro `<script>` tags.

## Decisions

### D1. Page frame

`src/layouts/PageLayout.astro` wraps `BaseLayout.astro` with:

- a skip link (`.visually-hidden` until `:focus`);
- `BrandHeader`;
- `<main id="main-content" tabindex="-1">`;
- a footer with the MedlinePlus credit from copy.

Layout and viewport:

- **Content width:** `min(100% - 2 * gutter, 75rem)`.
- **Gutter:** `max(var(--space-m), env(safe-area-inset-left))` on the left, and the same with `env(safe-area-inset-right)` on the right.
- **Viewport meta:** `width=device-width, initial-scale=1, viewport-fit=cover`. Zoom is never limited.
- **Testable insets:** the CSS reads the insets through the custom properties `--safe-left`, `--safe-right`, `--safe-top` and `--safe-bottom`, defaulting to `env(safe-area-inset-*, 0px)`. E2E tests override them with an injected style to emulate a notch. Headless Chromium reports zero insets, so this is how the notch scenario becomes testable. An integration test asserts that the properties fall back to `env()` in the built CSS.

`src/pages/404.astro` uses the same frame, a grandmother-voice message and a single primary `Button` to the home page.

### D2. Spanish formatting functions

`src/lib/format/` holds pure functions that receive the word table from `src/lib/copy/es-co.ts` as an argument (dependency injection keeps `src/lib/format` free of Spanish literals and testable):

- **`formatNumber(n)`:** uses `Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 })`, giving `2,5`.
- **`formatCount(n)`:** used for `unit` quantities. Quarter fractions render as `¼`, `½`, `¾`, and mixed numbers as `1 ½`.
- **`formatIngredient(ingredient, words)`:** applies the spec table. Unit words pluralize when the quantity is not 1 (`gramo`/`gramos`, `mililitro`/`mililitros`). Preparation follows after a comma; the household measure follows in parentheses. `pinch` and `to-taste` capitalize the name first.
- **`formatDuration(minutes, words)`:** `45 minutos`, `1 minuto`, `1 hora`, `1 hora y 5 minutos`, `2 horas y 30 minutos`.
- **`buildIssueUrl({ repository, title, pageUrl, words })`:** returns `https://github.com/<repository>/issues/new?title=…&body=…` with `URLSearchParams` encoding.

### D3. Filtering model

`src/lib/filters/` holds pure, unit-tested modules:

- **`index.ts`:** `buildFilterIndex(recipes)` returns, per recipe, `{ slug, mealTypes, diets, mainFlavors, difficulty, equipmentOptions }`. It is serialized once into the page as `<script type="application/json" id="recipe-index">`, a single DRY source for the client.
- **`equipment.ts`:** `equipmentOptions(methods, alternatives)` returns a list of equipment sets: the base set, plus one set per alternative with the replaced method swapped. Each set is the union of each method's required equipment from the cooking-method catalog. `no-cook` contributes nothing.
- **`match.ts`:** `matches(entry, selection)` implements OR within the groups and AND across groups. The equipment group matches when some option set is a subset of the selected equipment. A group with nothing selected always matches.
- **`query.ts`:** `parseSelection(search)` and `serializeSelection(selection)` map ids to and from Spanish URL slugs, ignoring unknown values. The parameters are `comida`, `dieta`, `sabor`, `cocina` and `dificultad`.
- **URL slugs:** each domain catalog gains an ASCII Spanish `urlSlug`:

| Catalog | URL slugs |
|---|---|
| Meal types | `desayuno`, `almuerzo`, `cena`, `refrigerio`, `acompanamiento`, `ensalada`, `sopa`, `postre`, `bebida`, `pan`, `salsa` |
| Diets | `vegetariana`, `sin-gluten`, `sin-lacteos`, `baja-en-grasa`, `baja-en-sodio`, `baja-en-carbohidratos` |
| Main flavors | `dulce`, `salado`, `acido`, `amargo`, `umami`, `picante` |
| Equipment | `estufa`, `horno`, `freidora-de-aire`, `parrilla`, `olla-a-presion`, `microondas` |
| Difficulty | `1`–`5` |

  A unit test asserts that every slug is unique within its catalog and ASCII.

### D4. Catalog page

`src/pages/index.astro` replaces the placeholder:

- **Heading and intro:** an `h1` and an intro sentence from copy.
- **Filters:** `<form id="recipe-filters" hidden>` holds five `<details>` groups (meal type open by default). Each has a `<summary>` heading with a selected-count `<span>` and `CheckboxChip`s. The `hidden` attribute is removed by the client script, so without JavaScript no dead controls show.
- **Status:** `<p role="status">` for the count; the `Quitar filtros` secondary `Button`; an empty-state paragraph.
- **Results:** `<ul>` of `RecipeCard`s in a CSS grid (`repeat(auto-fill, minmax(min(100%, 17rem), 1fr))`).
- **Wide screens:** from 64rem, filters sit in a sticky left column of 20rem.

`src/components/catalog/RecipeCard.astro` uses a stretched-link pattern: the title link's `::after` covers the card, so the whole card is one tap target and the link's accessible name is just the title.

- **Photo:** `<Picture>` with formats AVIF, WebP and JPEG and widths `[320, 600]`, displayed at a 4:3 ratio with `object-fit: cover`. The first three cards get `loading="eager"`.
- **Details:** `DifficultyRating`, the total time from `formatDuration`, main flavor labels joined with ` · `, and the low-carb badge.

`src/client/catalog-filters.ts`:

- reads the JSON index;
- restores the selection from `location.search`;
- on each `change`, computes visible slugs with `matches()`, toggles each card's `hidden`, updates the counts and the live region, and calls `history.replaceState` with `serializeSelection()`;
- handles `Quitar filtros`;
- on load, removes every `sessionStorage` key with the prefix `casa-icaco:checks:`.

`replaceState` is used instead of `pushState` so that the back button returns to the previous page, not to every chip toggle.

### D5. Recipe page

`src/pages/recetas/[slug]/index.astro` generates one page per entry with `getStaticPaths()`. Components live in `src/components/recipe/`:

| Component | Content |
|---|---|
| `RecipeHero` | `<figure>` with `<Picture>` (widths `[400, 600]`, `max-inline-size: 600px`, eager, `fetchpriority="high"`) and a `<figcaption>` with the credit |
| `RecipeFacts` | Difficulty, times, methods, alternatives (the method label followed by its text), flavors and diet badges |
| `RecipeOrigin` | Only when `origin` exists; the external link uses `target="_blank"`, `rel="noopener noreferrer"` and a visually hidden `(se abre en otra pestaña)` suffix from copy |
| `IngredientChecklist` | `Checkbox` per ingredient with `formatIngredient()` text and `data-ingredient-id` |
| `RecipeSteps` | `<ol>` with large counters, duration hints and step notes through `Note` |
| `RecipeNotes` | General notes |
| `SourceAttribution` | Adapted-from sentence, original author, source link, and the report link built by `buildIssueUrl()` |

Layout: a single column on narrow screens. From 64rem there are two columns: photo, facts and ingredients on the left; steps and notes on the right.

`SeoHead` receives the title, the summary and an absolute URL of a 600 px JPEG rendition from `getImage()`, with `og:type` set to `article`.

`src/client/ingredient-checklist.ts` stores the checked ids as a JSON array under `casa-icaco:checks:<slug>` in `sessionStorage`. It restores them on load and updates them on `change`. The storage key builder `checklistKey(slug)` lives in `src/lib/storage/keys.ts`, so the catalog cleaner and `add-cooking-mode` share it (DRY).

- *Alternative:* `localStorage` with an expiry. Rejected: session scope plus the catalog reset matches "kept on reload, cleared when leaving the recipe" with less code.

### D6. Testing strategy

| Level | Tests |
|---|---|
| Unit | Every function in `src/lib/format/`, `src/lib/filters/` and `src/lib/storage/` (AAA), with recipe fixtures from `buildRecipe()` |
| Integration (Container API) | `RecipeCard`, `RecipeFacts`, `RecipeOrigin`, `IngredientChecklist`, `RecipeSteps`, `SourceAttribution`, `PageLayout` |
| Integration (`happy-dom`) | `catalog-filters.ts` and `ingredient-checklist.ts`, driven through DOM events with a fixture index |
| Integration (build output) | Image budget, hero attributes, `og:*` tags, the safe-area properties and the absence of zoom limits |
| E2E | The flows in the tasks, at the six viewports of the `site-shell` spec, reusing the shared helpers. Recipes with specific traits (an origin, an air-fryer alternative) are looked up in the built JSON index, not hard-coded, so content changes do not break tests |

## Risks / Trade-offs

- **[About 238 cards make the home page HTML heavy]** → Cards are small and compress well; images below the first row are lazy. A pagination change can follow if the catalog grows a lot (YAGNI now).
- **[Collapsed filter groups hide options]** → Each summary shows its selected count, and the meal type group starts open. The trade-off reduces visual overload for the audience.
- **[Session storage differs per tab]** → Acceptable: cooking happens in one tab, and the requirement is reload persistence.
- **[`astro preview` and GitHub Pages differ in 404 handling]** → Both serve `404.html` for unknown paths. The e2e test checks the content, not the exact server status.
- **[Safe-area emulation relies on custom properties]** → An integration test guarantees the properties default to `env()`, so production behavior equals the tested behavior.
