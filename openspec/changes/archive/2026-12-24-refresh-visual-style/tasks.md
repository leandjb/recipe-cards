# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason. The next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act` and `// Assert`. Integration tests that read `dist/` run after `pnpm build`. E2E tests MUST reuse `tests/helpers/e2e/`. Prerequisite: `add-cooking-theme` and `add-site-navigation` are applied, and `pnpm verify` passes before task 1.1.

## 1. Tokens

- [x] 1.1 Red: extend `tests/unit/lib/design/tokens.test.ts` and `tests/unit/lib/design/themes.test.ts`, asserting that:
  - the base color roles include `rule` #C8B9A6;
  - `solarized-light` `rule` is #93A1A1;
  - for the base tokens and every theme, `rule` reaches at least 1.4:1 on `page` and `surface` and is below the `border` ratio on `page`;
  - `size.ruleWidth` is `1px`;
  - `radius` equals `{ control: '0.5rem', media: '0.75rem', pill: '999rem' }`.

  Verify that `pnpm test:unit` fails.
- [x] 1.2 Green: update `src/lib/design/tokens.ts` per design D1, and add `rule` to the style guide role swatches (measured against `page`). Run `pnpm design:reference`. Verify that `pnpm test:unit` passes, and that `pnpm build && pnpm test:integration` passes, including the style guide coverage and the skill reference tests.

## 2. Flat-depth convention

- [x] 2.1 Red: write `tests/unit/conventions/flat-depth-checker.test.ts` with fixtures, asserting that:
  - `box-shadow: 0 2px 4px var(--color-text)` is reported with file and line;
  - `text-shadow: 1px 1px var(--color-text)` is reported;
  - `box-shadow: none` is accepted;
  - `transform: scale(1.05)` inside `.card:hover { ... }` is reported;
  - `transform: translateY(-150%)` in a non-hover rule is accepted;
  - shadows in `src/lib/design/tokens.ts` and in SVG assets are ignored.

  Add a repository test to `tests/unit/conventions/design-conventions.test.ts`. Verify that the checker tests fail because `tests/helpers/conventions/flat-depth.ts` does not exist.
- [x] 2.2 Green: implement `tests/helpers/conventions/flat-depth.ts` per design D2. Verify that `pnpm test:unit` passes, including the repository check on the current `src/`.

## 3. Recipe cards and filters

- [x] 3.1 Red: add e2e tests in `tests/e2e/catalog.test.ts` at 390 × 844 and 1440 × 900, asserting that:
  - every `.recipe-card` has computed `border-top-width` `0px`, background `rgba(0, 0, 0, 0)` and `box-shadow` `none`;
  - every card `img` has `border-radius` `12px` and a width-to-height ratio of 4:3 within 1%;
  - the card title `font-family` starts with `"Fraunces Variable"`;
  - the meta line color equals the `text-muted` token;
  - a focused card title link has an underline thickness of at least 2px and a visible focus ring;
  - every filter `details` except the last has a `1px` bottom border with the `rule` color, the last has none, and the filter form has no border;
  - every chip has a computed border radius equal to `999rem` in pixels.

  Verify that `pnpm test:e2e` fails on these assertions.
- [x] 3.2 Green: restyle `RecipeCard.astro`, `CatalogFilters.astro` and `CheckboxChip.astro` per design D3 and D4. Verify that `pnpm test:e2e` passes, including `tests/e2e/responsive.test.ts`, the image budget integration test and the touch-target audits.

## 4. Frame: site bar, introduction band and footer

- [x] 4.1 Red: add e2e tests in `tests/e2e/site-bar.test.ts` and `tests/e2e/home.test.ts`, asserting that:
  - the site bar has a `1px` bottom border in the `rule` color, background equal to `page` and `box-shadow` `none`;
  - at 1440 × 900 the introduction band's background equals `surface`, its bounding box spans `0` to `window.innerWidth`, and the `h1` left edge equals the catalog `h2` left edge within 1px;
  - the `h1` is inside `main`;
  - the footer background equals `surface` and spans the viewport width;
  - the footer shows `Casa Icaco` in the display typeface and the `text` color before the credit link;
  - with `--safe-bottom: 44px` emulated at 390 × 844, the footer link does not overlap the bottom 44px band.

  Extend `tests/integration/site/page-layout.test.ts`, asserting that the `intro` slot renders inside `main` before `.page-column`. Verify that `pnpm build && pnpm test:integration` and `pnpm test:e2e` fail on these assertions.
- [x] 4.2 Green: implement design D4 in `BrandHeader.astro`, `PageLayout.astro` (full-width `main`, the `.page-column` wrapper, the `intro` slot and the footer band) and `src/pages/index.astro` (the introduction moved into the `intro` slot). Verify that `pnpm build && pnpm test:integration` and `pnpm test:e2e` pass, including the no-overflow audits at all six viewports and the safe-area tests.

## 5. Recipe page

- [x] 5.1 Red: add e2e tests in `tests/e2e/recipe.test.ts` at 390 × 844, asserting that:
  - the hero image has a `12px` border radius;
  - each main section after the first has a `1px` top border in the `rule` color and `0px` on the other sides;
  - the first section has no top border.

  Verify that `pnpm test:e2e` fails on these assertions.
- [x] 5.2 Green: implement design D5 in `RecipeHero.astro` and `src/pages/recetas/[slug]/index.astro`. Verify that `pnpm test:e2e` passes, including the recipe audits and the one-primary-action check.

## 6. Documentation

- [x] 6.1 Update the design-system skill `.agents/skills/apply-design-system/SKILL.md` with these rules: use `rule` for decorative separators only, use the radius scale, add no shadows and no hover scaling, and separate with space and rules. Add a Gotchas line to `AGENTS.md` naming the flat-depth convention test. Verify that `pnpm test:unit` passes, including the agents-md and skills convention tests.

## 7. Quality gate

- [x] 7.1 Run `pnpm lint:slop` and verify that it reports no finding in the changed files. Run `pnpm verify` and verify that it exits with code 0, with coverage at or above 90% lines and 85% branches on `src/lib/`.
- [x] 7.2 Run `./node_modules/.bin/openspec validate refresh-visual-style --strict` and verify that it reports the change as valid.

## Workflow follow-up

- Archive `add-design-system` and `add-frontend-ui`, then `add-cooking-theme` and `add-site-navigation`, before archiving this change.
