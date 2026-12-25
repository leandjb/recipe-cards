# AGENTS.md

Instructions for AI agents that change Casa Icaco. Read this file before every change.

## Overview

Casa Icaco is a static website of healthy recipes for older Colombian home cooks. Recipes are adapted from MedlinePlus. The site is built with Astro and TypeScript and deployed to GitHub Pages at `https://leandjb.github.io/recipe-cards/`.

## Rules

- English MUST be used for code, comments, tests, documentation, skills and OpenSpec artifacts.
- Spanish (es-CO) MUST be used for UI copy and recipe content. UI copy MUST live in `src/lib/copy/`.
- Test-driven development MUST be followed: production code MUST NOT be written without a failing test (red, green, refactor).
- Unit tests MUST use the Arrange-Act-Assert (AAA) markers `// Arrange`, `// Act` and `// Assert`, in that order.
- DRY, KISS and YAGNI SHOULD guide every change.
- Verification MUST be automated. Tasks MUST NOT contain human-verification steps.
- Images MUST NOT be AI-generated. Photos MUST come from the recipe's own source page and MUST be optimized with ImageMagick.
- Commands MUST run inside the project container. The host MUST NOT need anything except Docker.
- Dependencies MUST be pinned to exact versions.
- Tests MUST NOT live in `src/`, and tests MUST NOT use the network except the local preview server.

## Glossary

Each term has an English identifier for code, a Spanish label for the user interface, and a definition.

| Identifier               | Label                     | Definition                                                                                  |
| ------------------------ | ------------------------- | ------------------------------------------------------------------------------------------- |
| recipe                   | `Receta`                  | A dish with its ingredients, steps and notes.                                               |
| portion                  | `Porción`                 | The amount of food for one person. Quantities are always per person.                        |
| ingredient               | `Ingrediente`             | A food item with a quantity, used in a recipe.                                              |
| household measure        | `Medida casera`           | A measure used at home, such as a cup or a spoon.                                           |
| step                     | `Paso`                    | One numbered instruction of a recipe.                                                       |
| note                     | `Nota`                    | Extra information attached to a recipe or to a step.                                        |
| note type                | `Tipo de nota`            | One of five kinds of note, each with its own label, icon and colors.                        |
| flavor                   | `Sabor`                   | A basic taste, a sensation or an aroma that describes a recipe.                             |
| flavor group             | `Grupo de sabores`        | Basic tastes, chemical sensations or aromas; every recipe has one basic taste.              |
| main flavor              | `Sabor principal`         | One of the six flavors offered as filters: the five basic tastes and spicy.                 |
| difficulty               | `Dificultad`              | A rating from 1 (easiest) to 5 (hardest), shown as stars.                                   |
| difficulty level         | `Nivel de dificultad`     | One step of the difficulty scale, with its word, such as `Fácil`.                           |
| cooking method           | `Método de cocción`       | The main way food is cooked, such as baking or steaming.                                    |
| alternative method       | `Método alternativo`      | Another cooking method that gives a similar result.                                         |
| equipment                | `Equipo`                  | A tool or appliance needed to cook a recipe.                                                |
| meal type                | `Tipo de comida`          | A meal category, such as breakfast or dinner.                                               |
| diet                     | `Dieta`                   | A dietary pattern that a recipe fits, such as low-sodium; taken from the source categories. |
| low-carb                 | `Bajo en carbohidratos`   | A diet derived from the source: at most 20 g of carbohydrates per serving.                  |
| unit                     | `Unidad`                  | How an ingredient is measured: `g`, `ml`, `unit`, `pinch` or `to-taste`.                    |
| origin                   | `Origen`                  | The region or tradition a recipe comes from.                                                |
| source and provenance    | `Fuente`                  | The page a recipe was adapted from, and the credit given to it; it must match the snapshot. |
| snapshot                 | `Copia de la fuente`      | The frozen source data of one recipe, with its photo hash, in `data/medlineplus/`.          |
| scaffold                 | `Borrador`                | A new recipe file with the facts from the snapshot and empty judgment fields.               |
| catalog                  | `Catálogo`                | The full list of recipes shown on the site.                                                 |
| catalog page             | `Página del catálogo`     | One group of up to 12 matching recipes shown at a time on the catalog.                      |
| filter group             | `Grupo de filtros`        | A set of options that narrows the catalog.                                                  |
| equipment option         | `Opción de equipo`        | One set of kitchen equipment that can cook a recipe, considering alternatives.              |
| URL selection parameters | `Parámetros de selección` | The Spanish query parameters that preserve catalog filter selections in the URL.            |
| ingredient checklist     | `Lista de ingredientes`   | A per-recipe checked list kept in session storage.                                          |
| share rendition          | `Imagen para compartir`   | A JPEG rendition of the recipe photo at no more than 600 px wide for sharing metadata.      |
| cooking mode             | `Modo cocina`             | A view that shows one step at a time in large text.                                         |
| step fragment            | `Fragmento de paso`       | A URL fragment such as `#paso-4` that selects the active cooking step.                      |
| font scale level         | `Nivel de escala`         | One of five cooking text sizes from 100% to 200%.                                           |
| kitchen timer            | `Temporizador de cocina`  | A countdown attached to a timed cooking step.                                               |
| wake lock                | `Bloqueo de pantalla`     | A browser request that keeps the cooking screen awake while visible.                        |
| completion alert         | `Alerta de finalización`  | The assertive message, sound and optional vibration when a timer finishes.                  |
| lower third              | `Tercio inferior`         | The bottom third of the screen, within thumb reach.                                         |
| font scale               | `Escala de letra`         | A setting that enlarges all text on the site.                                               |
| brand name               | `Casa Icaco`              | The name of the site, shown in the header and in every page title.                          |
| slogan                   | `Eslogan`                 | The brand promise shown under the name and used as default description.                     |
| brand mark               | `Isotipo`                 | The square drawing of an icaco under a roof, used as logo and icon.                         |
| logo lockup              | `Logotipo`                | The brand mark and the name `Casa Icaco` drawn together in one SVG.                         |
| palette primitive        | `Color base`              | One of the six named brand colors that every other color builds on.                         |
| design token             | `Token de diseño`         | A named visual value, such as a color or a size, emitted as a CSS var.                      |
| color role               | `Rol de color`            | A design token that names what a color is for, such as text or border.                      |
| color theme              | `Tema de color`           | A set of color-role values that overrides the base colors on the pages that select it.      |
| touch target             | `Área táctil`             | The tappable area of a control, at least 48 by 48 CSS pixels.                               |
| compact height           | `Altura compacta`         | The layout condition for phones held sideways, at most 500 px tall.                         |
| voice check              | `Revisión de voz`         | The automated check of Spanish text for register, words and length.                         |
| lexicon                  | `Léxico`                  | The list of non-Colombian food words and their Colombian replacements.                      |

## Architecture

| Path                      | Purpose                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/`                | Pure logic: site paths, copy and domain code. Imports nothing from Astro, the DOM or Node I/O.                              |
| `src/lib/copy/`           | All user-facing Spanish copy, in `es-co.ts`, plus the voice checker and the lexicon.                                        |
| `src/lib/color/`          | Color math, such as the WCAG contrast ratio.                                                                                |
| `src/lib/brand/`          | Brand data: palette primitives and the page title template.                                                                 |
| `src/components/brand/`   | Brand components: the site bar with the logo and navigation, and the page metadata.                                         |
| `src/lib/design/`         | Design tokens, the CSS variable emitter and the token reference renderer.                                                   |
| `src/lib/domain/`         | Domain catalogs with English ids: difficulty, note types, equipment, cooking methods, flavors, meal types, diets and units. |
| `src/lib/recipe/`         | Recipe schema factory, validator, content rules, source parsers and low-carb derivation.                                    |
| `src/lib/format/`         | Spanish quantity, duration, ingredient and issue-link formatters.                                                           |
| `src/lib/filters/`        | Catalog filter semantics, equipment options, URL selection and the filter index.                                            |
| `src/lib/storage/`        | Namespaced browser storage-key builders.                                                                                    |
| `src/lib/image/`          | JPEG marker reader and the photo normalization contract.                                                                    |
| `src/components/ui/`      | Shared UI components: buttons, chips, checkboxes, notes, rating, methods, lower third, icons.                               |
| `src/components/catalog/` | Catalog cards and filter-form components.                                                                                   |
| `src/components/recipe/`  | Recipe hero, facts, origin, checklist, steps, notes and attribution components.                                             |
| `src/lib/cooking/`        | Pure cooking state: stepper, timer and font-scale modules.                                                                  |
| `src/components/cooking/` | Cooking-mode page markup, lower-third controls and finish components.                                                       |
| `src/client/`             | Browser-only controllers for catalog filters, checklists and cooking mode.                                                  |
| `src/client/cooking/`     | Cooking navigation, font scale, wake lock, timer view and completion alert controllers.                                     |
| `src/assets/icons/`       | The custom outline icon set: 24 x 24, 2 px stroke, drawn with `currentColor`.                                               |
| `src/styles/`             | Global base styles: reset, typography, links, focus ring and reduced motion.                                                |
| `src/tools/design/`       | Node command-line tool that writes the token reference of the design system skill.                                          |
| `src/assets/brand/`       | The SVG brand mark and logo lockup, the source of every brand icon and logo.                                                |
| `src/tools/brand/`        | Node command-line tool that generates the logo lockup, the brand icons and the share image.                                 |
| `src/tools/importer/`     | MedlinePlus importer: polite fetching, page parsing, photos, snapshots and scaffolds.                                       |
| `src/tools/recipes/`      | Recipe checker and catalog checks: completeness and photo integrity.                                                        |
| `src/content/recipes/`    | One folder per recipe: `recipe.yaml` and `photo.jpg`. Folder names are source slugs.                                        |
| `data/medlineplus/`       | Imported snapshots, one JSON file per recipe. Generated; never edited by hand.                                              |
| `public/`                 | Generated brand assets served as-is: favicons, touch icon and share image.                                                  |
| `src/layouts/`            | Astro layouts shared by pages.                                                                                              |
| `src/pages/`              | Astro routes. File names are public URLs.                                                                                   |
| `src/pages/recetas/`      | Dynamic recipe-detail routes at `/recetas/<slug>/`.                                                                         |
| `tests/unit/`             | Unit tests for `src/lib/` and the repository conventions.                                                                   |
| `tests/integration/`      | Build output and toolchain tests.                                                                                           |
| `tests/e2e/`              | End-to-end tests against the production build.                                                                              |
| `tests/helpers/`          | Shared test helpers, including the convention checkers.                                                                     |
| `tests/fixtures/`         | Fixtures for the test helpers.                                                                                              |
| `.agents/skills/`         | Project skills, versioned with the repository.                                                                              |
| `astro.config.ts`         | Astro configuration: site, base path and output.                                                                            |
| `vitest.config.ts`        | Vitest projects: unit, integration and e2e.                                                                                 |

Dependency rule: `src/lib/` is pure. `src/tools/` (Node command-line tools) and the future `src/client/` (browser-only code) depend on `src/lib/`, never the reverse. Node runs `src/tools/` directly, so their relative imports use the `.ts` extension.

Data flow:

```text
MedlinePlus -> importer -> data/ -> adaptation -> src/content/ -> build -> dist/ -> GitHub Pages
```

## Commands

Run every command in the container with `docker compose run --rm app <command>`, except the dev server.

| Purpose                         | Command                                                      |
| ------------------------------- | ------------------------------------------------------------ |
| Install dependencies            | `docker compose run --rm app pnpm install --frozen-lockfile` |
| Start the dev server            | `docker compose up dev`                                      |
| Build the static site           | `docker compose run --rm app pnpm build`                     |
| Run unit tests                  | `docker compose run --rm app pnpm test:unit`                 |
| Run integration tests           | `docker compose run --rm app pnpm test:integration`          |
| Run end-to-end tests            | `docker compose run --rm app pnpm test:e2e`                  |
| Measure coverage                | `docker compose run --rm app pnpm coverage`                  |
| Lint TypeScript                 | `docker compose run --rm app pnpm lint`                      |
| Check formatting                | `docker compose run --rm app pnpm format:check`              |
| Type check Astro and TypeScript | `docker compose run --rm app pnpm check`                     |
| Detect AI-look patterns         | `docker compose run --rm app pnpm lint:slop`                 |
| Regenerate brand assets         | `docker compose run --rm app pnpm brand:assets`              |
| Regenerate the token reference  | `docker compose run --rm app pnpm design:reference`          |
| Import MedlinePlus recipes      | `docker compose run --rm app pnpm import:medlineplus`        |
| Check recipe files              | `docker compose run --rm app pnpm recipes:check`             |
| Run the full quality gate       | `docker compose run --rm app pnpm verify`                    |

## Testing

- `tests/unit/` covers pure logic and the repository conventions. It runs without a browser.
- `tests/integration/` covers the build output and the toolchain probe.
- `tests/e2e/` drives headless Chromium against the production build served locally.
- Coverage thresholds are 90% lines and 85% branches on `src/lib/`.
- Every unit test follows the AAA structure. The example below shows the shape.

```ts
it('prefixes an internal path with the base path', () => {
  // Arrange
  const path = '/recetas/';

  // Act
  const result = withBase(path, '/recipe-cards/');

  // Assert
  expect(result).toBe('/recipe-cards/recetas/');
});
```

## Skills

Project skills live in `.agents/skills/<name>/SKILL.md`. Load a skill when its purpose matches the task.

| Skill                      | Purpose                                                     |
| -------------------------- | ----------------------------------------------------------- |
| `openspec-apply-change`    | Implement the tasks of an OpenSpec change.                  |
| `openspec-archive-change`  | Archive a completed OpenSpec change.                        |
| `openspec-explore`         | Think through an idea before or during a change.            |
| `openspec-propose`         | Create a change with its proposal, design, specs and tasks. |
| `openspec-sync-specs`      | Sync the delta specs of a change into the main specs.       |
| `openspec-update-change`   | Revise the artifacts of an existing change.                 |
| `apply-design-system`      | Build pages and components with the design system.          |
| `unslop-anything`          | Review user interfaces for AI-generated patterns.           |
| `write-casa-icaco-copy`    | Write Spanish copy in the Casa Icaco voice.                 |
| `adapt-medlineplus-recipe` | Import and adapt a MedlinePlus recipe into a recipe file.   |

## Gotchas

- Files in `src/pages/` become public URLs, so their Spanish names are intentional.
- Internal links MUST use the base-aware `href()` helper from `src/lib/site/paths.ts`.
- Photos live in `src/content/`, not in `public/`.
- Chromium needs `--no-sandbox` inside the container. It loads only the local preview server.
- Node runs TypeScript natively, so only erasable syntax is allowed: no `enum` and no `namespace`.
- `localStorage` and `sessionStorage` keys use the `casa-icaco:` prefix.
- Run `pnpm brand:assets` after changing `src/assets/brand/mark.svg`, and commit the files in `public/`. `rsvg-convert` rasterizes the mark, because ImageMagick's own SVG renderer drops strokes.
- `pnpm brand:assets` also regenerates the logo lockup, `src/assets/brand/logo.svg` and `public/logo.svg`, from Passion One 900 through `@fontsource/passion-one`. Passion One is a build-time source only, and no page loads it.
- `.unslop-anything/chart.md` records the brand and the accepted design exceptions for `unslop-anything`.
- Colors and font sizes MUST come from design tokens. Convention tests reject raw values, emoji and the accent color outside the primary button, the lower third and the brand name.
- Styles under `src/` MUST NOT declare shadows or scale elements on hover or focus; the flat-depth convention test in `tests/unit/conventions/design-conventions.test.ts` fails on both. Use the `rule` color role for decorative separators only.
- Themes override only color roles. Select one with the `theme` prop of `BaseLayout`, and run `pnpm design:reference` after any theme change.
- Run `pnpm design:reference` after changing `src/lib/design/tokens.ts`, and commit the skill reference.
- `src/lib/` modules that `src/tools/` imports use `.ts` extensions in their relative imports too.
- Icons are inlined with `set:html`, so scoped styles do not reach them. Style them with `:global(...)`.
- `happy-dom` has no layout engine and no file `import.meta.url`. DOM helper tests stub element boxes and resolve fixtures from the project root.
- `puppeteer` build scripts are denied in `pnpm-workspace.yaml`, so no browser is downloaded at install time.
- Catalog filter and page changes use `history.replaceState`; they do not add a history entry for every chip toggle or page. The `pagina` parameter is written only above page 1, and any filter change resets it.
- Ingredient checklist state uses the `casa-icaco:checks:<slug>` session-storage prefix and resets on the catalog page.
- Timer logic in `src/lib/cooking/` MUST receive time from the caller; browser code owns `Date.now()` and never the pure modules.
- Wake lock is released automatically when hidden and MUST be re-acquired when the document becomes visible again.
- The Web Audio context for a timer alert MUST be created on a user gesture, such as starting the timer.
- The cooking route uses `BaseLayout` directly with the brand header disabled, not `PageLayout`.
- The site bar is sticky except at compact height, `scroll-padding` keeps focus visible below it, and pages set `navCurrent` to mark their section.
- Safe-area test insets use the `--safe-left`, `--safe-right`, `--safe-top` and `--safe-bottom` CSS custom properties.
- Only `pnpm import:medlineplus` uses the network. It sends one request per second, and a re-run without `--refresh` makes no request.
- Never edit `photo.jpg` or `data/medlineplus/`. Re-run the importer; the photo test compares each photo with its recorded hash.
- Test builds MUST set `ASTRO_CACHE_DIR` and a temporary `--outDir`, as `buildSite()` in `tests/helpers/build.ts` does, so that they never write the production content cache.
- The production build MUST print no `[WARN]` or `[ERROR]` line; `tests/integration/build/clean-build.test.ts` fails on any.
- Root config files, such as `vitest.config.ts`, import relative modules with explicit `.ts` extensions.

## OpenSpec

Work follows explore, propose, apply and archive. OpenSpec artifacts are written in English, use RFC 2119 keywords, order tasks test-first, and contain no human-verification steps.
