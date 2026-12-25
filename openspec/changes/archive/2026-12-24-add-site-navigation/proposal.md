# Proposal

## Why

The header is a loose block that scrolls away. It has no visible navigation, and the brand mark, name and slogan do not read as one unit. Older cooks have no labeled way back to the recipes from a recipe page, and the home page starts with a plain heading that does not introduce the brand. In addition, the skip link is rendered after the header, so the first Tab focuses the logo, not the skip link as the site shell requires.

## What Changes

- Replace the header block with a site bar that stays at the top while scrolling on regular screens. It contains the brand lockup (mark and name as one link home) and a labeled `Recetas` link inside a navigation landmark.
- Define the brand lockup proportions: the mark matches the name's line height and both share one vertical center.
- Mark the current section with a visible, non-color-only indicator and `aria-current="page"`.
- Keep the bar static at the compact height (phones held sideways), so it does not take vertical space from content.
- Keep focused elements and fragment targets visible below the sticky bar (WCAG 2.2 Focus Not Obscured).
- Move the slogan out of the header into a new home introduction that uses the slogan as the page heading. The catalog heading `Recetas saludables` becomes the `#recetas` section that the `Recetas` link targets.
- Render the skip link before the site bar, so that it is the first focusable element of every page that has one.
- **BREAKING** (spec level only): the header no longer shows the slogan. The logo is no longer the only navigation link.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `brand-identity`: the slogan moves from the header to the home introduction. New requirement for the lockup proportions.
- `site-shell`: "Single-level navigation" now allows the `Recetas` link. New requirements for the sticky site bar, the current-section indicator, focus not obscured and skip-link order.
- `recipe-catalog`: new requirement for the home introduction and the `#recetas` catalog anchor.

## Impact

- Code: `src/components/brand/BrandHeader.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/PageLayout.astro`, `src/pages/index.astro`, `src/styles/global.css` (scroll padding), `src/lib/design/tokens.ts` (site bar size token), `src/lib/copy/es-co.ts` (navigation labels).
- Tests: `tests/integration/brand/brand-header.test.ts`, `tests/integration/site/page-layout.test.ts`, `tests/e2e/home.test.ts`, `tests/e2e/responsive.test.ts`, plus a new `tests/e2e/site-bar.test.ts`.
- Docs: the `AGENTS.md` architecture and gotchas sections, the design-system skill and the regenerated token reference.
- Cooking pages are unaffected: they keep `showBrandHeader={false}`.
- Ordering: the modified capabilities come from `add-branding` and `add-frontend-ui`. Those changes MUST be archived first. This change SHOULD be applied before `refresh-visual-style`, which restyles the bar.
