# Proposal

## Why

The pages look like a wireframe. Every card, filter group and control is boxed in the same 2 px gray border with one small radius, everything sits on one flat off-white field, and the brand colors barely appear. The project's chosen style is editorial (`.unslop-anything/chart.md`): depth comes from type, space, hairline rules and color fields, not from boxes or shadows. Applying that style properly gives the site a modern look and a personality of its own without lowering contrast or adding the template look of rounded, shadowed cards.

## What Changes

- Add a decorative `rule` color role for hairline separators, and a 1 px `ruleWidth` size token.
- Replace the single radius with a scale: control, media and pill, each with a distinct value.
- Forbid shadows and hover scaling through a convention test (flat depth).
- Restyle the recipe cards as editorial items: rounded photo, display-font title, muted meta line, no border box and no background box.
- Separate the catalog filter groups with hairline rules instead of 2 px borders.
- Give the home introduction a full-width `surface` color band, and give the site bar a hairline bottom rule.
- Turn the footer into a full-width `surface` band that shows the brand name and the source credit.
- Round the recipe page hero photo with the media radius, and separate the recipe page's main sections with hairline rules.
- Add the `rule` role to the `solarized-light` theme, so the theme contract stays complete.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `design-tokens`: new requirements for the `rule` role, the radius scale and flat depth.
- `recipe-catalog`: new requirements for editorial card presentation, ruled filter groups and the introduction band.
- `recipe-page`: new requirement for the rounded hero photo and the ruled sections.
- `site-shell`: new requirements for the site bar rule and the footer band.

## Impact

- Code: `src/lib/design/tokens.ts`, `src/components/catalog/RecipeCard.astro`, `src/components/catalog/CatalogFilters.astro`, `src/components/ui/CheckboxChip.astro`, `src/components/brand/BrandHeader.astro`, `src/layouts/PageLayout.astro`, `src/pages/index.astro`, `src/pages/recetas/[slug]/index.astro`, `src/components/recipe/RecipeHero.astro`.
- Tests: the convention checkers in `tests/helpers/conventions/` (a new flat-depth checker), `tests/unit/lib/design/`, `tests/integration/design/`, `tests/e2e/`.
- Docs: the regenerated token reference, the design-system skill and the `AGENTS.md` gotchas.
- Ordering: this change MUST be applied after `add-cooking-theme`, which defines the theme contract that gains `rule`, and after `add-site-navigation`, which creates the site bar and the home introduction it styles. Its modified capabilities come from `add-design-system` and `add-frontend-ui`, which MUST be archived first.
