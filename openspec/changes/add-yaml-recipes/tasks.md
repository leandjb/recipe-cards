# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason; the next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act`, `// Assert` and the shared builders in `tests/helpers/builders/`. Tests MUST NOT use the network.

## 1. Domain catalogs and parsing helpers

- [ ] 1.1 Red: write unit tests for `src/lib/domain/flavors.ts` (17 ids in three groups; main flavors exactly the five basic tastes plus `spicy`), `meal-types.ts` and `diets.ts` (ids and MedlinePlus category slugs from the `recipe-import` spec; `low-carb` without slug), and `units.ts`; verify they fail
- [ ] 1.2 Green: implement the catalogs and add their Spanish labels to `src/lib/copy/es-co.ts` (`snack` labeled `Refrigerio`); verify the tests from 1.1 and the copy voice test pass
- [ ] 1.3 Red: write unit tests for `parseIsoDuration()` (`PT20M` → 20, `PT1H15M` → 75, `PT0M` → 0, invalid input throws) and `parseGrams()` (`10 gramos` → 10, `4g` → 4, `1.5 gramos` → 1.5, missing → null) in `src/lib/recipe/parse.ts`; verify they fail
- [ ] 1.4 Green: implement both parsers; verify the tests from 1.3 pass

## 2. Schema and structural validation

- [ ] 2.1 Add `tests/helpers/builders/recipe.ts` (`buildRecipe(overrides)`, a complete recipe object) and `tests/helpers/builders/snapshot.ts` (`buildSnapshot(overrides)`); verify `pnpm check` type-checks them
- [ ] 2.2 Red: write unit tests for `createRecipeSchema()` and `validateRecipe()` asserting first that the default `buildRecipe()` output is valid, then covering every scenario of the `recipe-schema` spec (description fields, classification ids, basic taste required, times, `servings` rejected, duplicate ids, unit and household rules, steps limits, unknown and unused ingredient references, note types, alternatives, Spanish Wikipedia only, MedlinePlus source URL), asserting the reported `path` of each issue; verify they fail
- [ ] 2.3 Green: implement `src/lib/recipe/schema.ts` (Zod and photo-file schema injected) and `src/lib/recipe/validate.ts`; verify the tests from 2.1 and 2.2 pass and `pnpm coverage` keeps the thresholds

## 3. Content rules

- [ ] 3.1 Red: write unit tests for `deriveLowCarb()` (10 g → true, 20 g → true, 20.5 g → false, null → false) and for each rule module in `src/lib/recipe/rules/` covering every scenario of the `recipe-content-rules` spec, with additional exception fixtures for the diet keywords (`harina de maíz`, `leche de almendras`, `mantequilla de maní`, `carne de soya`, `pasta sin gluten`); verify they fail
- [ ] 3.2 Green: implement `low-carb.ts`, `diet-keywords.ts` and the rule modules, and register them in `validateRecipe()`; verify the tests from 3.1 pass

## 4. Content collection and checker

- [ ] 4.1 Red: write `tests/integration/content/build-fails.test.ts` (build with `RECIPES_DIR` pointing to `tests/fixtures/recipes/invalid/` exits non-zero and prints the slug and `difficulty`) and `tests/integration/content/checker.test.ts` (`pnpm recipes:check` over `tests/fixtures/recipes/valid/` exits 0; over the invalid fixture exits 1 with `slug path: message` lines); verify they fail
- [ ] 4.2 Green: implement `src/content.config.ts` (glob collection, `RECIPES_DIR` override, injected `z` and `image()`) and `src/tools/recipes/check.ts` with the `recipes:check` script; verify the tests from 4.1 pass

## 5. Importer

- [ ] 5.1 Save the fixture pages under `tests/fixtures/medlineplus/`: one category page per kind, `pollo-con-mole` (JSON-LD), `barquitos-de-calabacita` (no JSON-LD) and one recipe without nutrition; verify the files exist and contain the expected markers (`application/ld+json` present or absent, `og:image` present)
- [ ] 5.2 Red: write unit tests for `createPoliteFetcher()` with fake `fetch`, `sleep` and `now` (one request per second, User-Agent header, retries on 429 and 503 with 2 s, 4 s and 8 s delays, failure after three retries, no retry on 404); verify they fail
- [ ] 5.3 Green: implement `src/tools/importer/http.ts`; verify the tests from 5.2 pass
- [ ] 5.4 Red: write unit tests for the category parser and the recipe page parser against the fixtures (meal type and diet mapping, recipe in two categories, JSON-LD extraction with durations in minutes, markup fallback, servings from `7 porciones` and `Porciones: 6`, carbohydrates or null, share image URL from JSON-LD or `og:image`); verify they fail
- [ ] 5.5 Green: add `node-html-parser` (exact version) and implement `categories.ts` and `recipe-page.ts`; verify the tests from 5.4 pass
- [ ] 5.6 Red: write unit tests for the snapshot serializer (sorted keys, 2-space indentation, trailing newline, identical output for identical input) and for `buildScaffold()` (deterministic fields filled, `low-carb` derived, credit `MedlinePlus / <author>`, judgment fields empty), plus an integration test proving the scaffold writer never overwrites an existing file; verify they fail
- [ ] 5.7 Green: implement `snapshot.ts` and `scaffold.ts`; verify the tests from 5.6 pass

## 6. Photo pipeline

- [ ] 6.1 Red: write unit tests for `src/lib/image/jpeg.ts` on byte fixtures (dimensions from SOF0 and SOF2, progressive flag, APP1 and APP13 detection, non-JPEG input throws) and for `buildNormalizeArgs()` (exact argument list from design D6, quality parameter); verify they fail
- [ ] 6.2 Green: implement both; verify the tests from 6.1 pass
- [ ] 6.3 Red: write `tests/integration/importer/photo.test.ts`, which generates a 600 × 315 and a 230 × 230 source with `magick` into a temporary directory and asserts: the normalized output is 600 × 315, progressive, at most 100 KB, without APP1 or APP13, with its SHA-256 returned; the small source is rejected and no file is written; verify it fails
- [ ] 6.4 Green: implement `src/tools/importer/photo.ts` (size guard, normalization, quality step-down, hash); verify the test from 6.3 passes
- [ ] 6.5 Wire `src/tools/importer/cli.ts` (`--slug`, `--refresh`, summary, exit code) with the `import:medlineplus` script, and add an integration test running the CLI against a local fixture server built in the test; verify it writes a snapshot, a photo and a scaffold, and that a second run makes no request

## 7. Catalog tests and import

- [ ] 7.1 Red: write `tests/integration/content/catalog.test.ts` (completeness in both directions; every recipe passes `validateRecipe` with its snapshot; every photo matches `photoSha256` and the JPEG constraints) and `tests/integration/content/photo-integrity.test.ts` (a replaced photo in a temporary copy fails with the recipe name); verify they fail because no content exists yet
- [ ] 7.2 Run `pnpm import:medlineplus` (network access is required here only) to create every snapshot, photo and scaffold; verify `data/medlineplus/` holds one JSON file per recipe listed by the category pages (about 238), each with `photoSha256`, and that the photo checks in `catalog.test.ts` pass while the adaptation checks still fail

## 8. Agent guidance

- [ ] 8.1 Write `.agents/skills/adapt-medlineplus-recipe/SKILL.md`, `references/conversions.md` and `references/difficulty-rubric.md` per design D9 and D11, with Spanish examples only inside fenced code blocks; verify the skills conformance and English-only tests pass
- [ ] 8.2 Update `AGENTS.md`: glossary rows (flavor groups, main flavor, meal type, diet, low-carb threshold, unit, household measure, snapshot, provenance, scaffold), architecture rows (`src/lib/recipe/`, `src/lib/image/`, `src/tools/importer/`, `src/tools/recipes/`, `src/content/recipes/`, `data/medlineplus/`), the `import:medlineplus` and `recipes:check` commands and the skills index entry; verify the `AGENTS.md` integrity test passes

## 9. Adaptation of the catalog

Each batch is the next 20 snapshot slugs in alphabetical order (`ls data/medlineplus | sort`), adapted following the `adapt-medlineplus-recipe` skill.

- [ ] 9.1 Adapt batch 1 (slugs 1–20); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.2 Adapt batch 2 (slugs 21–40); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.3 Adapt batch 3 (slugs 41–60); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.4 Adapt batch 4 (slugs 61–80); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.5 Adapt batch 5 (slugs 81–100); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.6 Adapt batch 6 (slugs 101–120); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.7 Adapt batch 7 (slugs 121–140); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.8 Adapt batch 8 (slugs 141–160); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.9 Adapt batch 9 (slugs 161–180); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.10 Adapt batch 10 (slugs 181–200); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.11 Adapt batch 11 (slugs 201–220); verify `pnpm recipes:check <slugs>` exits 0
- [ ] 9.12 Adapt the remaining slugs (221 to the end); verify `pnpm recipes:check` with no arguments exits 0 for the whole catalog

## 10. Integration check

- [ ] 10.1 Run the full gate; verify `pnpm test:integration` reports the catalog completeness, validity and photo integrity tests green, and `docker compose run --rm app pnpm verify` exits 0

## Workflow follow-up

- Request written permission from Food Hero (`Food.Hero@oregonstate.edu`) for the recipe photos (business task outside automated acceptance).
- Archive this change after it is merged.
