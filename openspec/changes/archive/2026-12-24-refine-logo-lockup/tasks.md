# Tasks

All commands run as `docker compose run --rm app <command>`. A red task MUST end with the new tests failing for the expected reason. The next green task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act` and `// Assert`, in that order.

## 1. Dependencies

- [x] 1.1 Add `@fontsource/passion-one` and a font-parsing library as dev dependencies with exact versions (`pnpm add -D -E <package>`). Verify that `pnpm install --frozen-lockfile` exits 0 and that the Passion One weight 900 `woff` file exists in `node_modules/@fontsource/passion-one/files/`.

## 2. Minimal mark

- [x] 2.1 Red: extend `tests/integration/brand/mark.test.ts` so that it asserts at most three drawn shapes (`path`, `circle`, `rect`, `ellipse`, `polygon`), no `linearGradient`, `radialGradient`, `filter` or `feDropShadow` element, and the three palette colors `espresso`, `icaco` and `hoja`. Verify that `pnpm test:integration` fails on the shape count.
- [x] 2.2 Green: remove the highlight dot from `src/assets/brand/mark.svg`. Verify that the tests from 2.1 pass.

## 3. Logo lockup builder

- [x] 3.1 Red: create `tests/unit/tools/brand/logo.test.ts` with AAA tests for `buildLogoSvg()`, using fake glyph path data, asserting that:
  - the output is well-formed SVG with a `title` of `Casa Icaco`, no `text` element and a `viewBox` wider than tall;
  - the `Casa` paths are filled with `espresso` and the `Icaco` paths with `icaco`;
  - the mark shapes are included once, at the left;
  - the same input gives byte-identical output.

  Verify that `pnpm test:unit` fails because the module does not exist.
- [x] 3.2 Green: implement `src/tools/brand/logo.ts` (design D4) with named layout constants and `.ts` relative imports. Verify that `pnpm test:unit` passes.

## 4. Lockup file and share image

- [x] 4.1 Red: create `tests/integration/brand/logo.test.ts` asserting that `src/assets/brand/logo.svg` is well-formed, has a `title` of `Casa Icaco`, has no `text` element, has a `viewBox` wider than tall, paints only with palette primitives, and that `public/logo.svg` is byte-identical to it. Extend `tests/integration/brand/assets.test.ts` so that `og-default.png` is 1200 × 630, at most 150 KB and not blank, and `favicon.svg` is still the mark. Verify that `pnpm test:integration` fails because `logo.svg` does not exist.
- [x] 4.2 Green: load the Passion One 900 font in `src/tools/brand/assets.ts`, build the lockup, write `src/assets/brand/logo.svg` and `public/logo.svg`, and rasterize the lockup for the share image (design D5). Run `pnpm brand:assets` and commit the generated files. Verify that `pnpm test:integration` passes and that a second `pnpm brand:assets` run leaves `git status` clean for those files.

## 5. Header

- [x] 5.1 Red: update the header component tests in `tests/integration/` and the e2e checks in `tests/e2e/` so that the logo link has the accessible name `Casa Icaco, inicio`, contains one inline `aria-hidden` SVG lockup, has no separate name text span, and has a touch target of at least 48 × 48 CSS pixels with no horizontal overflow at the six audited viewports. Verify that `pnpm test:integration` fails on the missing lockup.
- [x] 5.2 Green: render `logo.svg` in `src/components/brand/BrandHeader.astro`, size it with design tokens only, and remove `.site-bar__name`. Verify that `pnpm build && pnpm test:integration` passes with no `[WARN]` or `[ERROR]` build line, and that `pnpm lint`, `pnpm check` and `pnpm lint:slop` pass.

## 6. Build output and documentation

- [x] 6.1 Red: extend `tests/integration/build/output.test.ts` so that no HTML or CSS in `dist/` contains an `@font-face` rule for Passion One or a reference to `fonts.googleapis.com` or `fonts.gstatic.com`. Verify the result; it passes only if the build never loads the font.
- [x] 6.2 Add the lockup to `AGENTS.md`: a glossary row (identifier `logo lockup`, label `Logotipo`, definition "The brand mark and the name `Casa Icaco` drawn together in one SVG."), and the `src/tools/brand/` and `src/assets/brand/` rows. Add a Gotchas line saying that `pnpm brand:assets` also regenerates the lockup and that Passion One is a build-time source only. Verify that `pnpm test:unit` passes, including `tests/unit/conventions/agents-md.test.ts`.

## 7. Quality gate

- [x] 7.1 Run `pnpm verify` and verify that it exits 0.

## Workflow follow-up

- Archive this change only after `add-branding`, so that its MODIFIED requirements apply to existing `brand-identity` requirements.
