# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason; the next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act`, `// Assert` and shared builders from `tests/helpers/`.

## 1. Color contrast and palette primitives

- [x] 1.1 Red: write unit tests for `src/lib/color/contrast.ts` (`contrastRatio('#000000', '#FFFFFF')` is 21, identical colors give 1, argument order does not matter, 3-digit and lowercase hex accepted, invalid hex throws); verify `pnpm test:unit` fails on them
- [x] 1.2 Green: implement `relativeLuminance()` and `contrastRatio()` with the WCAG formula; verify the tests from 1.1 pass
- [x] 1.3 Red: write unit tests for `src/lib/brand/palette.ts` asserting the six primitive values and that every required pairing in design D2 reaches at least 7:1; verify they fail
- [x] 1.4 Green: implement the frozen palette record; verify the tests from 1.3 pass

## 2. Copy, titles and voice checker

- [x] 2.1 Red: write unit tests for `pageTitle()` in `src/lib/brand/title.ts` (home title equals `Casa Icaco · Recetas saludables con la sazón de las abuelas`; page title `Pollo con mole` gives `Pollo con mole · Casa Icaco`) and for `absoluteUrl(site, base, path)`; verify they fail
- [x] 2.2 Green: add the `brand` and `meta` namespaces to `src/lib/copy/es-co.ts` and implement both functions; verify the tests from 2.1 pass
- [x] 2.3 Red: write unit tests for `findVoiceViolations()` covering every scenario of the `brand-voice` spec (informal markers, formal text accepted, each lexicon entry with its suggestion, `plátano verde` and `plátano maduro` allowed, `plátano` alone flagged, tropes, a 26-word sentence flagged with its count, a clean multi-sentence text accepted); verify they fail
- [x] 2.4 Green: implement `src/lib/copy/voice.ts` and `src/lib/copy/lexicon.ts`; verify the tests from 2.3 pass and `pnpm coverage` keeps the thresholds
- [x] 2.5 Add `tests/helpers/copy.ts` (`collectCopyEntries`) with its unit test, and `tests/unit/copy/voice-of-copy.test.ts` asserting that every copy entry has no voice violation; verify it passes

## 3. Brand mark and generated assets

- [x] 3.1 Red: write `tests/integration/brand/mark.test.ts` asserting that `src/assets/brand/mark.svg` is well-formed XML with a square `viewBox`, a `title` element and only palette primitive colors in `fill` and `stroke`; verify it fails
- [x] 3.2 Green: author `mark.svg` per design D3; verify the test from 3.1 passes
- [x] 3.3 Red: write unit tests for the pure `magick` argument builders in `src/tools/brand/assets.ts` (favicon, touch icon, share image) and integration tests asserting that `public/favicon.svg` equals the mark, that the three PNGs have their exact dimensions and are not blank (standard deviation above 0.01), and that `og-default.png` is at most 150 KB; verify they fail
- [x] 3.4 Green: implement the builders and the runner, add the `brand:assets` script and generate the assets with `pnpm brand:assets`; verify the tests from 3.3 pass

## 4. Typefaces and light theme

- [x] 4.1 Red: extend `tests/integration/build/output.test.ts` to assert `@font-face` rules for `Fraunces Variable` and `Atkinson Hyperlegible Next Variable` with same-origin URLs under `/recipe-cards/`, and no reference to `fonts.googleapis.com` or `fonts.gstatic.com`; verify it fails after `pnpm build`
- [x] 4.2 Green: add the exact-pinned Fontsource packages, import them in `BaseLayout.astro` and define `--font-display` and `--font-body` with fallbacks; verify `pnpm build && pnpm test:integration` passes

## 5. Header, metadata and layout

- [x] 5.1 Red: write Container API integration tests for `src/components/brand/BrandHeader.astro` (renders `copy.brand.name` and `copy.brand.slogan`, the link targets the base path with accessible name `copy.brand.homeLinkLabel`, the mark has `aria-hidden="true"`) and `src/components/brand/SeoHead.astro` (title from `pageTitle()`, description fallback to the slogan, absolute `og:image`, `og:site_name`, `og:locale` `es_CO`, canonical link, the three icon links, `color-scheme` and `theme-color` metas); verify they fail
- [x] 5.2 Red: extend `tests/e2e/home.test.ts` to assert the header name and slogan, the logo accessible name, the home title, the default `og:image`, and the computed background #FAF6EF with `prefers-color-scheme: dark` emulated; verify `pnpm test:e2e` fails on these assertions
- [x] 5.3 Green: implement both components and use them in `BaseLayout.astro`, with `color-scheme: light` on the root; verify the tests from 5.1 and 5.2 pass with `pnpm test:integration && pnpm test:e2e`

## 6. Agent guidance and documentation

- [x] 6.1 Write `.agents/skills/write-casa-icaco-copy/SKILL.md` and `references/examples.md` per design D7, with Spanish examples only inside fenced code blocks; verify the skills conformance test and the English-only test pass
- [x] 6.2 Write `.unslop-anything/chart.md` per design D8; verify `pnpm lint:slop` exits 0
- [x] 6.3 Update `AGENTS.md`: glossary rows (brand name, slogan, brand mark, palette primitive, voice check, lexicon), architecture rows (`src/lib/color/`, `src/lib/brand/`, `src/components/brand/`, `src/assets/brand/`, `src/tools/brand/`, `public/`), the `pnpm brand:assets` command, and the skills index entry for `write-casa-icaco-copy`; verify the `AGENTS.md` integrity test passes
- [x] 6.4 Run the full gate; verify `docker compose run --rm app pnpm verify` exits 0

## Workflow follow-up

- Search `Casa Icaco` in the Colombian trademark registry (SIC) before public promotion. This is a business task, not part of the automated acceptance of this change.
- Archive this change after it is merged.
