# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason. The next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act` and `// Assert`. Integration tests that read `dist/` run after `pnpm build`. E2E tests MUST reuse `tests/helpers/e2e/`.

## 1. Copy and tokens

- [x] 1.1 Red: add unit tests asserting that:
  - `copy.nav.label` is `Principal` and `copy.nav.recipes` is `Recetas`, and both pass `tests/unit/copy/voice-of-copy.test.ts`;
  - `tokens.size.siteBar` is `4.5rem` and is at least `tokens.size.touchMin` plus twice `tokens.space.s`.

  Verify that `pnpm test:unit` fails.
- [x] 1.2 Green: add the `nav` copy entries to `src/lib/copy/es-co.ts` and `size.siteBar` to `src/lib/design/tokens.ts`. Run `pnpm design:reference`. Verify that `pnpm test:unit` passes, including the skill reference test.

## 2. Site bar markup and layout order

- [x] 2.1 Red: rewrite `tests/integration/brand/brand-header.test.ts` for the Container API render, asserting that:
  - a `header` contains a `nav` with `aria-label="Principal"`;
  - the nav has exactly two links: the home link with `aria-label="Casa Icaco, inicio"` and `href="/recipe-cards/"`, holding the `aria-hidden` mark and the text `Casa Icaco`, and the `Recetas` link with `href="/recipe-cards/#recetas"`;
  - the output does not contain the slogan;
  - with `current="recipes"` the `Recetas` link has `aria-current="page"`, and without it no link has `aria-current`.

  Extend `tests/integration/site/page-layout.test.ts`, asserting that the skip link appears before the `header` in the rendered HTML. Verify that `pnpm test:integration` fails.
- [x] 2.2 Green: implement design D1 and D4 in `BrandHeader.astro`, `BaseLayout.astro` (the `before-header` slot) and `PageLayout.astro` (the skip link moved into that slot, and the `navCurrent` prop forwarded). Verify that `pnpm build && pnpm test:integration` passes.

## 3. Home introduction

- [x] 3.1 Red: add integration tests on `dist/index.html`, asserting that:
  - it has exactly one `h1` with the slogan, followed by the catalog lead;
  - the introduction has an `svg` with `aria-hidden="true"` and no `img` or `picture`;
  - an element with `id="recetas"` contains the `h2` `Recetas saludables`, the filter form and every card;
  - the `Recetas` link has `aria-current="page"`.

  Update the existing image budget test so that it still requires exactly three eager images on the page. Verify that `pnpm build && pnpm test:integration` fails.
- [x] 3.2 Green: implement design D5 in `src/pages/index.astro` and pass `navCurrent="recipes"`. Verify that `pnpm build && pnpm test:integration` passes.

## 4. Browser behavior

- [x] 4.1 Red: create `tests/e2e/site-bar.test.ts` and update `tests/e2e/home.test.ts`. The tests assert:
  - the header shows `Casa Icaco` and not the slogan, and the `h1` is the slogan;
  - the lockup mark height is within 2 px of the name line height, and their centers are within 2 px, at 390 × 844 and 1440 × 900;
  - after `window.scrollTo(0, 1500)` the bar top is 0 at 390 × 844, and the bar bottom is at most 0 at 844 × 390;
  - loading `#recetas` at 390 × 844 puts the top of the `h2` at or below the bar bottom;
  - tabbing until a recipe card link has focus at 390 × 844 leaves its top at or below the bar bottom;
  - the computed `border-block-end-width` or underline thickness of the current `Recetas` link is at least 3 px;
  - on a recipe page, the first Tab focuses `Saltar al contenido` and Enter focuses `#main-content`;
  - both nav links are inside the viewport at 320 × 568, and each is at least 48 × 48 CSS pixels.

  Verify that `pnpm test:e2e` fails on the new assertions.
- [x] 4.2 Green: implement design D2 and D3 in `BrandHeader.astro`, `src/styles/global.css` (scroll padding) and `src/pages/index.astro` (the sticky filter offset). Verify that `pnpm test:e2e` passes, including `tests/e2e/responsive.test.ts` audits at all six viewports and `tests/e2e/style-guide.test.ts`.

## 5. Agent documentation

- [x] 5.1 Update `AGENTS.md`:
  - the architecture row for `src/components/brand/` mentions the site bar;
  - a Gotchas line says that the site bar is sticky except at compact height, that `scroll-padding` keeps focus visible, and that pages set `navCurrent` to mark their section.

  Update `.agents/skills/apply-design-system/SKILL.md` with the lockup rule (mark sized `1lh` of the name). Verify that `pnpm test:unit` passes, including the agents-md and skills convention tests.

## 6. Quality gate

- [x] 6.1 Run `pnpm lint:slop` and verify that it reports no new findings. Run `pnpm verify` and verify that it exits with code 0.
- [x] 6.2 Run `./node_modules/.bin/openspec validate add-site-navigation --strict` and verify that it reports the change as valid.

## Workflow follow-up

- Archive `add-branding` and `add-frontend-ui` before archiving this change.
