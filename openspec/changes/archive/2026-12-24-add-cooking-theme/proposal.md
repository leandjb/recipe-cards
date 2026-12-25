# Proposal

## Why

Cooking mode uses the same colors as the rest of the site. It has no identity of its own, although it is the screen where a cook spends the most time, often with the phone on a bright counter. A Solarized Light theme gives cooking mode a calm, warm, low-glare look of its own. The rest of the site keeps the Casa Icaco brand colors. Because the original Solarized accents fail the project's contrast rules, the theme MUST be adapted rather than copied.

## What Changes

- Add a theme layer to the design tokens. A theme overrides the color roles and note colors and nothing else. The default brand colors stay the base theme.
- Add a `solarized-light` theme built on the Solarized Light palette. It uses `base3` as page, `base2` as surface and `base02` as text. Solarized accent hues are darkened where needed to meet the existing AAA text and 3:1 non-text rules.
- Apply the `solarized-light` theme to every cooking page, including its dialog, alert, lower third and notes. Every other page stays on the brand theme.
- Extend the contrast tests, the token reference and the style guide to cover every theme. A theme cannot ship below the contrast rules.
- **BREAKING** (spec level only): the brand-identity requirement "Single light theme" becomes "Light themes only". The site keeps `color-scheme: light` and still ignores a dark preference, but two light themes now exist.

## Capabilities

### New Capabilities

- `color-themes`: named color themes that override the color roles of the design tokens. Covers the theme contract, the Solarized Light theme and how a page selects a theme.

### Modified Capabilities

- `design-tokens`: the contrast requirements for color roles and note colors MUST hold for every theme, not only the base one.
- `brand-identity`: "Single light theme" becomes "Light themes only". The site may render more than one theme, and all of them are light.
- `cooking-mode`: cooking pages MUST render with the `solarized-light` theme.
- `style-guide`: the token showcase MUST show the color roles of every theme with their contrast ratios.

## Impact

- Code: `src/lib/design/tokens.ts` (theme definitions), `src/lib/design/css-variables.ts` or a sibling (theme CSS emission), `src/lib/design/reference.ts`, `src/components/ui/DesignTokens.astro`, `src/layouts/BaseLayout.astro` (theme attribute), `src/pages/recetas/[slug]/cocinar.astro`, `src/pages/guia-de-estilo.astro`.
- Tests: `tests/unit/lib/design/`, `tests/integration/design/`, `tests/e2e/cooking*.test.ts`, `tests/e2e/style-guide.test.ts`.
- Docs: `.agents/skills/apply-design-system/references/tokens.md` (regenerated), the `AGENTS.md` glossary and the design-system skill.
- Dependencies: none.
- Ordering: the modified capabilities come from `add-design-system`, `add-branding` and `add-cooking-mode`. Those changes MUST be archived before this one, so that the MODIFIED requirements exist in `openspec/specs/`.
