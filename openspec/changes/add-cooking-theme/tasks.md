# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason. The next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act` and `// Assert`. Integration tests that read `dist/` run after `pnpm build`.

## 1. Theme tokens

- [x] 1.1 Red: move the contrast assertions of `tests/unit/lib/design/tokens.test.ts` into a helper that takes `(label, colors)`, and run it for `base` and for every entry of `themes` (text roles at least 7:1, non-text roles at least 3:1, note rules, distinct note borders; failures prefixed with the theme name). Add `tests/unit/lib/design/themes.test.ts`, asserting that:
  - every theme's color key set equals the key set of `tokens.color`;
  - `themes` is deeply frozen;
  - `solarized-light` has `page` #FDF6E3, `surface` #EEE8D5 and `text` #073642;
  - every theme `page` has a relative luminance of at least 0.8.

  Verify that `pnpm test:unit` fails because `themes` is not exported.
- [x] 1.2 Green: add `themes` with the `solarized-light` values from design D3 to `src/lib/design/tokens.ts`, typed with the shape of `tokens.color`. Verify that `pnpm test:unit` passes. If a ratio fails, darken the value along the same hue and update D3.

## 2. Theme emission

- [x] 2.1 Red: add unit tests in `tests/unit/lib/design/css-variables.test.ts` for `toThemeCss(themes)`, asserting that:
  - it emits one block per theme with the selector `:root[data-theme='solarized-light'], [data-theme='solarized-light']`;
  - the block contains only `--color-*` properties;
  - every property name also appears in `tokenEntries(tokens)`;
  - an empty theme record yields an empty string.

  Verify that they fail.
- [x] 2.2 Green: implement `toThemeCss` in `src/lib/design/css-variables.ts`, using `.ts` relative imports. Verify that `pnpm test:unit` passes.
- [x] 2.3 Red: add integration tests:
  - `tests/integration/design/tokens-output.test.ts` asserts that `dist/index.html` contains the `solarized-light` theme block with every theme color value;
  - a new `tests/integration/cooking/theme.test.ts` asserts that a built cooking page has `<html ... data-theme="solarized-light">` and that `dist/index.html` and a built recipe page have no `data-theme` attribute on `<html>`.

  Run `pnpm build && pnpm test:integration` and verify that the new tests fail.
- [x] 2.4 Red: add e2e tests to `tests/e2e/cooking.test.ts`, asserting that:
  - step 1 has a computed body background of `rgb(253, 246, 227)` and a step text color of `rgb(7, 54, 66)`;
  - the recipe page body background stays `rgb(250, 246, 239)`;
  - with `prefers-color-scheme: dark` emulated, the cooking body background stays `rgb(253, 246, 227)`;
  - with JavaScript disabled, the cooking body background is `rgb(253, 246, 227)`;
  - the opened timer dialog has the theme `page` background;
  - the accessibility audit at 390 × 844 reports zero violations.

  Run `pnpm test:e2e` and verify that the color assertions fail.
- [x] 2.5 Green: emit `toThemeCss(themes)` from `src/components/ui/DesignTokens.astro`, add the optional `theme` prop to `src/layouts/BaseLayout.astro` (rendered as `data-theme` on `<html>`), and pass `theme="solarized-light"` from `src/pages/recetas/[slug]/cocinar.astro`. Fix any cooking element that still shows brand colors without adding theme-specific CSS to components. Verify that `pnpm build && pnpm test:integration` and `pnpm test:e2e` pass, including the existing cooking layout and audit tests.

## 3. Style guide and reference

- [x] 3.1 Red: extend `tests/integration/design/style-guide.test.ts`, asserting that:
  - the guide has one section with `data-theme="solarized-light"` holding one swatch per color role and note color of that theme, each with its value and a contrast ratio;
  - the existing "exactly once" coverage test counts only swatches outside theme sections.

  Extend `tests/unit/lib/design/reference.test.ts`, asserting that the rendered reference contains a `## theme: solarized-light` table with every theme color. Verify that both fail.
- [x] 3.2 Green: render the theme swatch sections in `src/pages/guia-de-estilo.astro`, reusing the existing swatch markup, and extend `renderTokensReference` in `src/lib/design/reference.ts`. Run `pnpm design:reference`. Verify that `pnpm test:unit`, `pnpm build && pnpm test:integration` (including `tests/integration/design/skill-reference.test.ts`) and the style guide e2e audits pass.

## 4. Agent documentation

- [x] 4.1 Add the glossary row `color theme` | `Tema de color` and a Gotchas line to `AGENTS.md`. The Gotchas line says that themes override only color roles, that they are selected with the `BaseLayout` `theme` prop, and that `pnpm design:reference` MUST run after a theme change. Update the color section of `.agents/skills/apply-design-system/SKILL.md` to explain that components MUST NOT branch on the theme. Verify that `pnpm test:unit` passes, including the agents-md and skills convention tests.

## 5. Quality gate

- [x] 5.1 Run `pnpm verify` and verify that it exits with code 0, with coverage at or above 90% lines and 85% branches on `src/lib/`.
- [x] 5.2 Run `./node_modules/.bin/openspec validate add-cooking-theme --strict` and verify that it reports the change as valid.

## Workflow follow-up

- Archive `add-design-system`, `add-branding` and `add-cooking-mode` before archiving this change.
