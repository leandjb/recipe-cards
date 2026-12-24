# Proposal

## Why

Casa Icaco needs an extensive catalog of healthy recipes in Colombian Spanish, written for one person, with metric quantities a grandmother understands, and with a real photo of each dish. MedlinePlus publishes about 238 Spanish recipes as public-domain content, each with structured data, category tags and a photo of that exact dish. The site needs:

- a strict, structured recipe format;
- a reproducible import of that source;
- automated rules that let AI adapt every recipe with no human verification and still guarantee consistent, honest content: no wrong photos, no false `sin gluten` labels.

## What Changes

- A YAML recipe format: one folder per recipe at `src/content/recipes/<slug>/` holding `recipe.yaml` and `photo.jpg`. Keys are English and values are Spanish. Fields:
  - title, summary, photo with provenance;
  - difficulty 1–5 (1 is very easy);
  - flavors from a full taste catalog; cooking methods with alternatives; meal types; diets;
  - optional origin with a Spanish Wikipedia link;
  - single-portion ingredients with metric units and household measures;
  - steps with optional minutes and the ingredients they use;
  - typed notes; source attribution.
- A schema and validator shared by the Astro content collection, a command-line checker and the tests.
- Content rules:
  - voice and Colombian lexicon;
  - diet labels consistent with the ingredients;
  - low-carb label derived from the source nutrition (at most 20 g of carbohydrates per portion);
  - Celsius only; hygiene and leftover advice as typed notes;
  - sanity limits;
  - provenance that matches the source;
  - a complete catalog (one adapted recipe per imported source recipe).
- A MedlinePlus importer:
  - reads the 16 category pages (meal types and diets) and each recipe page, using JSON-LD with an HTML fallback;
  - stores deterministic snapshots in `data/medlineplus/`;
  - fetches politely and is tested offline with fixtures.
- A photo pipeline: download the share image of the same source page and normalize it with ImageMagick to a 600 × 315 progressive JPEG of at most 100 KB with no metadata. The resulting hash is recorded so that a replaced photo fails the tests. No image is generated with AI.
- A scaffold command that pre-fills every deterministic field of a new recipe and never overwrites adapted files.
- Adaptation of the whole MedlinePlus catalog into Casa Icaco recipes, in batches, each batch gated by the checker.
- A project skill `adapt-medlineplus-recipe`, and `AGENTS.md` updates.

Depends on `add-agents-context-and-foundation`, `add-branding` (voice checker) and `add-design-system` (difficulty, note type and cooking method catalogs).

## Capabilities

### New Capabilities

- `recipe-schema`: Structure, field types, units, references between ingredients and steps, and build-time validation of recipe files.
- `recipe-content-rules`: Semantic rules every published recipe must satisfy: voice, diet consistency, derived low-carb label, units of temperature, notes, sanity limits, provenance and catalog completeness.
- `recipe-import`: Import of MedlinePlus categories, recipes and photos into snapshots, normalized photos and scaffolds, with polite fetching and offline tests.

### Modified Capabilities

None.

## Impact

- **New code:**
  - `src/lib/domain/` (flavors, meal types, diets, units)
  - `src/lib/recipe/` (schema factory, validator, content rules, low-carb derivation)
  - `src/tools/importer/`, `src/tools/recipes/check.ts`
  - `src/content.config.ts`
- **New content:** `data/medlineplus/*.json` (about 238 snapshots), `src/content/recipes/*/recipe.yaml` and `photo.jpg` (about 238 each, roughly 10 MB of photos).
- **Dependencies (exact versions):** `node-html-parser`; `zod`, pinned to the version Astro bundles, for schema types in `src/lib/recipe/`.
- **Scripts:** `import:medlineplus`, `recipes:check`.
- **Documentation:** `AGENTS.md`, new skill `.agents/skills/adapt-medlineplus-recipe/`.
- **Legal:** recipes are attributed to MedlinePlus and their original author. The photo licensing risk is documented in the design.
- **Downstream:** `add-frontend-ui` renders this content and filters by its catalogs. `add-cooking-mode` uses step minutes and ingredient references.
