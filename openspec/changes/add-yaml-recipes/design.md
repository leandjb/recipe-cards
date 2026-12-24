# Design

## Context

See `proposal.md` for motivation.

**Source facts observed during exploration (December 2026):**

- `https://medlineplus.gov/spanish/recetas/` lists 238 recipes across 16 category pages: 11 meal types and 5 diets. A recipe belongs to 1–10 categories, mostly 2–5. `robots.txt` allows `/spanish/recetas/`.
- 202 recipe pages embed schema.org `Recipe` JSON-LD with name, description, author, `prepTime`/`cookTime` (ISO 8601), `recipeYield` (`7 porciones`), nutrition (`carbohydrateContent: "10 gramos"`), `recipeIngredient`, `recipeInstructions` and images. The JSON-LD `keywords` and `recipeCuisine` are unreliable (mole is labeled `americana`), so categories come from the category pages and origin is never inferred from `recipeCuisine`.
- The 36 pages without JSON-LD show the same data in the markup (`Tiempo de preparación`, `Porciones`, `Carbohidrato Total`) and an `og:image`.
- Every page has a 230 × 230 thumbnail and an `og:image` share image of 600 × 315 pixels of the same dish (`recipe_<name>_fb.jpg`, about 40 KB). The Food Hero originals of the same dishes are smaller (265 × 399) and carry an Oregon State University copyright, so they are not used.
- MedlinePlus lists "Healthy recipes" as public-domain content and asks for the credit `Source: MedlinePlus, National Library of Medicine`. It also states that images "may be copyright protected". About 92% of recipes credit Food Hero (`Héroe de Alimentos`) as author.
- Carbohydrates per serving: 126 recipes are at or under 20 g. Most recipes serve 4–8 people.

**Dependencies:** ImageMagick 7 is in the container (foundation), the voice checker comes from branding, and the difficulty, note type and cooking method catalogs from the design system.

## Goals / Non-Goals

**Goals:**

- Deterministic work (fetching, parsing, categories, photos, low-carb, scaffolding) is code with tests. Judgment work (single-portion quantities, household measures, voice, flavors, difficulty) is done by the AI agent and gated by validation and content rules.
- A wrong photo is impossible to publish silently: provenance plus hash checks.
- Tests never touch the network.

**Non-Goals:**

- No pages; `add-frontend-ui` renders the content.
- No periodic synchronization with MedlinePlus (YAGNI): the import runs once, and snapshots are the frozen source.
- No other recipe sources yet; the user plans to add them later.
- No AI image generation, and no image sources other than each recipe's own source page.

## Decisions

### D1. File format

YAML with English keys and Spanish values, one folder per recipe:

```yaml
# src/content/recipes/pollo-con-mole/recipe.yaml
title: Pollo con mole
summary: Pollo tierno en una salsa espesa de chile y cacao, sin azúcar añadida.
photo:
  file: ./photo.jpg
  alt: Presas de pollo bañadas en salsa de mole oscura, servidas en un plato hondo.
  source: https://medlineplus.gov/images/recipe_chickenmole_fb.jpg
  credit: MedlinePlus / Héroe de Alimentos
difficulty: 3
flavors: [salty, umami, spicy, bitter, smoky]
times: { prepMinutes: 20, cookMinutes: 45 }
methods: [boiled, stewed]
alternatives:
  - replaces: boiled
    method: pressure-cooked
    minutes: 15
    text: Cocine el pollo en olla a presión 15 minutos después de que empiece a pitar.
mealTypes: [dinner]
diets: [low-carb]
origin:
  country: México
  region: Puebla
  wikipedia: https://es.wikipedia.org/wiki/Estado_de_Puebla
ingredients:
  - { id: pollo, quantity: 250, unit: g, name: presas de pollo sin piel, household: 2 presas medianas }
  - { id: cacao, quantity: 3, unit: g, name: cacao en polvo sin azúcar, household: media cucharadita }
  - { id: sal, unit: pinch, name: sal }
steps:
  - text: Ponga el pollo en una olla con agua y cocínelo a fuego bajo.
    minutes: 30
    uses: [pollo]
    note: { type: food-safety, text: El pollo está listo cuando por dentro llega a 74 °C. }
notes:
  - { type: food-safety, text: Lávese las manos antes y después de tocar el pollo crudo. }
  - { type: storage, text: Guarde las sobras en la nevera antes de dos horas. }
source:
  publisher: MedlinePlus
  author: Héroe de Alimentos
  url: https://medlineplus.gov/spanish/recetas/pollo-con-mole/
  retrievedAt: 2026-12-23
```

Labels for every id come from the copy module. Display formatting, such as `250 gramos de presas de pollo sin piel (2 presas medianas)`, belongs to `add-frontend-ui`.

### D2. Domain catalogs

New frozen catalogs in `src/lib/domain/`, next to the difficulty, note type, equipment and cooking method catalogs from the design system:

| Catalog | Ids | Notes |
|---|---|---|
| `flavors.ts` | 17 ids in three groups | Main filter set: the five basic tastes plus `spicy`. Kokumi is excluded: obscure for the audience and debated as a basic taste |
| `meal-types.ts` | `breakfast`, `lunch`, `dinner`, `snack`, `side`, `salad`, `soup`, `dessert`, `drink`, `bread`, `sauce` | Each has its MedlinePlus category slug. `snack` is labeled `Refrigerio`, because `bocadillo` means guava paste in Colombia |
| `diets.ts` | `vegetarian`, `gluten-free`, `dairy-free`, `low-fat`, `low-sodium`, `low-carb` | Each has its category slug, except `low-carb`, which is derived |
| `units.ts` | `g`, `ml`, `unit`, `pinch`, `to-taste` | Quantity rules from the spec |

### D3. Schema factory and validator

The schema and the validator are shared by three consumers (DRY):

- **Schema:** `src/lib/recipe/schema.ts` exports `createRecipeSchema(z, photoFile)`. Zod and the photo-file schema are injected, so `src/lib` never imports Astro.
  - `src/content.config.ts` passes `z` from `astro/zod` and `image()` to a `glob({ pattern: '*/recipe.yaml', base })` collection. `base` defaults to `./src/content/recipes` and can be overridden by `RECIPES_DIR`, used only by the build-failure integration test.
  - Unit tests and the command-line checker pass `z` and a string schema that checks the photo file exists.
  - `zod` is a direct dependency pinned to the exact version Astro bundles, so `src/lib/recipe/` imports its types without importing Astro, and the injected `z` from `astro/zod` is the same instance.
- **Validator:** `src/lib/recipe/validate.ts` exports `validateRecipe(raw, context): Issue[]` with `Issue = { slug, path, message }`. It runs the schema, then structural refinements (unique ids, references, unused ingredients, alternatives), then content rules (D4). The checker, the tests and the build all report the same paths.

### D4. Content rules

`src/lib/recipe/rules/` holds one pure function per rule with the signature `(recipe, context) => Issue[]`, where `context` carries the snapshot:

- `voice.ts`: applies `findVoiceViolations` to every text field listed in the spec;
- `diets.ts`: keyword lists with exceptions in `diet-keywords.ts`; case-insensitive, accent-sensitive, whole-word;
- `low-carb.ts`: uses `deriveLowCarb(snapshot)` in `src/lib/recipe/low-carb.ts`, with `LOW_CARB_MAX_GRAMS = 20` per portion;
- `celsius.ts`: rejects `°F`, `ºF` and `grados Fahrenheit`;
- `hygiene.ts`: rejects steps that start with `Lávese las manos`;
- `sanity.ts`: maximum 1000 g or ml per ingredient; salt maximum 2.5 g;
- `provenance.ts`: `source.url` and `photo.source` must equal the snapshot values.

Each rule has its own unit tests built with `buildRecipe(overrides)` and `buildSnapshot(overrides)` from `tests/helpers/builders/` (DRY, AAA).

### D5. Importer

Node-only modules in `src/tools/importer/`, run with `node src/tools/importer/cli.ts`:

| Module | Responsibility |
|---|---|
| `http.ts` | `createPoliteFetcher({ fetch, sleep, now })`: at most 1 request per second, User-Agent `CasaIcacoImporter/1.0 (+https://github.com/leandjb/recipe-cards)`, retries on 429/5xx with delays of 2 s, 4 s and 8 s. Dependencies are injected so tests use fakes |
| `categories.ts` | Parses category pages with `node-html-parser` and returns `Map<slug, { mealTypes, diets }>`. Links to the 16 categories and to non-recipe pages are excluded |
| `recipe-page.ts` | JSON-LD first: `script[type="application/ld+json"]` with `@type: Recipe`. Fallback: the markup sections and `meta[property="og:image"]`. Uses `parseIsoDuration()` (`PT1H15M` → 75) and `parseGrams()` (`10 gramos`, `4g` → number) from `src/lib/recipe/parse.ts`, which are pure and unit-tested |
| `snapshot.ts` | Writes `data/medlineplus/<slug>.json` with sorted keys, 2-space indentation and a trailing newline |
| `photo.ts` | See D6 |
| `scaffold.ts` | See D7 |
| `cli.ts` | `pnpm import:medlineplus [--slug <slug>] [--refresh]` runs categories, then recipe pages, then photos, then scaffolds. It prints a summary and exits non-zero if any recipe failed. The category map is cached in `data/medlineplus-categories.json`, so a re-run without `--refresh` makes no request. `runImport()` is exported, so the integration test runs it in-process against a local server (`MEDLINEPLUS_BASE_URL`) with a no-op sleep, while the CLI keeps the real one-second interval |

Snapshot shape: `slug`, `url`, `retrievedAt`, `title`, `description`, `author`, `prepMinutes`, `cookMinutes`, `servings`, `carbohydratesPerServingGrams` (or `null`), `ingredients[]`, `instructions[]`, `mealTypes[]`, `diets[]`, `imageUrl`, `photoSha256`.

Extraction policies, from a survey of all 238 pages during implementation:

- **Per-field fallback:** each field comes from JSON-LD when present and valid, otherwise from the markup. Two pages report `carbohydrateContent: null` and one reports `25 grams`; one reports the invalid duration `PT6-12H`.
- **Times in markup:** ranges such as `20 a 30 minutos` or `6 a 8 horas` use the lower bound; `1 hora y 15 minutos` sums to 75. A missing time is 0. Chilling time (`Tiempo de enfriamiento`) is not cooking time.
- **Servings:** the first integer of `recipeYield` (`7 porciones`, `1 porción`, `6 servings`) or of `Porciones: 6`.
- **Share image:** `og:image` first, then the JSON-LD entry ending in `_fb.jpg`. `og:image` is correct on all 238 pages, while two JSON-LD image URLs are malformed.
- **Author:** the JSON-LD author name, then `Héroe de Alimentos` when the Food Hero block is present. Otherwise the recipe fails; no author is invented. All 36 pages without JSON-LD carry the Food Hero block.
- Three pages have no carbohydrate value (`arroz-con-pollo`, `postre-crujiente-de-invierno`, `tarta-de-manzana`), so they are never `low-carb`.

Fixtures are six recipe pages and two category pages, saved under `tests/fixtures/medlineplus/` once during implementation: `pollo-con-mole` (JSON-LD), `barquitos-de-calabacita` (markup only), `tarta-de-manzana` (no nutrition), `hojuelas-de-avena-remojadas-durante-la-noche-para-uno` (invalid JSON-LD duration), `pollo-en-salsa` (markup hour range) and `pan-integral-rapido` (malformed JSON-LD image), plus `cena` and `sin-gluten`. Spanish content in fixtures is exempt from the English-only check.

### D6. Photo pipeline with ImageMagick

- **Size guard:** the downloaded image's size is read with `magick identify -format '%w %h'`. Below 600 × 315, the recipe fails. Sources are never upscaled.
- **Normalization:** one pinned argument list, built by the pure `buildNormalizeArgs(input, output)` (unit-tested):

  ```
  magick <input> -auto-orient -strip -colorspace sRGB
         -resize 600x315^ -gravity center -extent 600x315
         -sampling-factor 4:2:0 -interlace JPEG -quality 82 <output>
  ```

  If the result exceeds 100 KB, quality steps down by 6 until it fits (floor 64). If it still does not fit, the recipe fails.
- **Integrity:** the SHA-256 of the final file is stored in the snapshot as `photoSha256`.
- **Verification:**
  - `src/lib/image/jpeg.ts` parses JPEG markers in pure TypeScript and is unit-tested on byte fixtures. It returns width, height, progressive (SOF2) and whether APP1 (EXIF/XMP) or APP13 segments exist.
  - The photo tests use it with file size and hash, so no image library is added (KISS).
- **Display:** Astro's image pipeline later derives AVIF and WebP variants at widths of 600 or less from this master, so the site never shows a photo larger than its source.

### D7. Scaffold

`buildScaffold(snapshot)` is pure and unit-tested. It returns:

- `title` from the source;
- the `photo` block with `file: ./photo.jpg`, `source: imageUrl` and `credit: "MedlinePlus / <author>"`;
- `times` from the snapshot;
- `mealTypes`;
- `diets`, the snapshot diets plus `low-carb` when derived;
- the `source` block.

Empty `summary`, `alt`, `flavors`, `methods`, `ingredients` and `steps` make validation fail until the agent adapts the recipe. The writer refuses to overwrite an existing `recipe.yaml`.

### D8. Checker and catalog tests

- **Checker:** `src/tools/recipes/check.ts` (`pnpm recipes:check [slug...]`) loads YAML with `yaml`, resolves the snapshot and runs `validateRecipe`. It prints `slug path: message` lines and exits 1 on any issue.
- **`tests/integration/content/catalog.test.ts`:**
  - completeness in both directions;
  - every recipe valid;
  - photo integrity (hash and JPEG constraints) for every recipe.
- **`tests/integration/content/build-fails.test.ts`:** runs `astro build` with `RECIPES_DIR` pointing to an invalid fixture and asserts a non-zero exit with the slug and field path in the output.

### D9. Adaptation procedure

The agent adapts each scaffold following the `adapt-medlineplus-recipe` skill.

**Quantities**

- **One portion:** divide source quantities by `servings`.
- **Metric conversion:** convert cups and spoons to `ml` for liquids, and to `g` with the density table in `references/conversions.md` for solids.
- **Rounding:** to whole numbers at 20 or more, and to 0.5 below 10.
- **Household measure:** add one for every `g` or `ml` quantity (`1 cucharada`, `media taza`, `2 presas`).
- **Indivisible items:** when division gives impractical amounts (`1/7 de pollo`, `1/8 de huevo`), adapt to a practical single portion (`2 presas`, `1 huevo pequeño`), or use an individual technique for breads and cakes (mug, ramekin or muffin-tin version). Keep the dish recognizable.

**Text**

- **Notes, not steps:** convert °F to °C (350 °F → 180 °C). Move hand-washing to `food-safety` notes and leftover advice to `storage` notes.
- **Voice:** grandmother voice, `usted`, Colombian lexicon, sentences of 25 words or fewer. Add at least one `grandma-secret` note when there is a genuine tip.

**Classification**

- **Difficulty rubric:**

| Level | Typical recipe |
|---|---|
| 1 | No cooking or at most 3 simple steps |
| 2 | One cooking method and at most 6 steps |
| 3 | Several components or timing coordination |
| 4 | Techniques that need practice: doughs, emulsions, controlled frying |
| 5 | Precise, multi-stage methods with little margin for error, like a Japanese cheesecake |

- **Flavors:** the basic tastes first, then sensations and aromas that clearly apply.
- **Methods:** list every method used; add `alternatives` when an oven step can be done in an air fryer, or a long simmer in a pressure cooker.
- **Origin:** only for a recognizably traditional dish with a Spanish Wikipedia article for the region. Otherwise omit it; never invent one.

**Steps**

- Step `minutes` only for passive or timed actions (simmer, bake, rest).
- `uses` lists every ingredient the step handles.

### D10. Batches

Recipes are adapted in alphabetical batches of 20 snapshot slugs, about 12 batches. Each batch is a task whose verification is `pnpm recipes:check <slugs>`. The catalog completeness test stays red until the last batch. The change is developed on a feature branch and merged only when `pnpm verify` is green.

### D11. `adapt-medlineplus-recipe` skill

`.agents/skills/adapt-medlineplus-recipe/SKILL.md`:

- **Description:** "Use this skill when importing, adapting, fixing or reviewing a Casa Icaco recipe YAML file, or when the user mentions MedlinePlus, portions, ingredients, household measures, recipe photos or the recipe checker — even if they only say 'add a recipe' or 'fix this dish'."
- **Body:** the workflow checklist (import or scaffold, read snapshot, adapt, check, fix), the defaults from D9, and gotchas:
  - `plátano` means plantain;
  - `pimentón` means bell pepper;
  - `bocadillo` means guava paste;
  - never edit `photo.jpg` by hand: re-run the importer;
  - never change `diets` against the source except `low-carb`, which is derived.
- **References:** `references/conversions.md` (°F/°C table, cup and spoon densities for about 40 common ingredients) and `references/difficulty-rubric.md`, loaded when converting quantities or rating difficulty. Voice details link to the `write-casa-icaco-copy` skill instead of repeating them (DRY).

## Risks / Trade-offs

- **[Photo copyright: MedlinePlus states images "may be copyright protected" and the photos originate from Food Hero (Oregon State University)]**
  - The user chose these photos explicitly to avoid wrong images.
  - Each photo carries a visible credit (`MedlinePlus / <author>`) and recorded provenance.
  - A removal request can be served per recipe: delete the photo, re-run the importer with another permitted source, and the integrity test will flag the change.
  - Asking Food Hero (`Food.Hero@oregonstate.edu`) for written permission is recommended as a business step outside this change.
- **[600 × 315 source photos look soft on large screens]** → Never upscaled. Layouts in `add-frontend-ui` cap the displayed photo width at 600 CSS pixels.
- **[AI adaptation errors in quantities or classifications]**
  - Schema, references, sanity limits, diet keywords and voice rules catch the mechanical errors; the rubric and conversion tables reduce judgment variance.
  - The site's error-report link (`add-frontend-ui`) gives readers a channel for the rest.
- **[Keyword lists miss an ingredient spelling]** → The lists are data with fixtures. Additions are one-line changes with a failing test first.
- **[Repository growth of about 10 MB of photos]** → Accepted YAGNI decision from exploration; revisit if the catalog grows beyond about 1,000 recipes.
- **[The import needs network access]** → It runs once during implementation and its output is committed; tests and builds stay offline.
