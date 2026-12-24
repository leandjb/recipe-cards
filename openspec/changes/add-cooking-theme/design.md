# Design

## Context

See `proposal.md` for motivation. Current state:

- `src/lib/design/tokens.ts` holds one deep-frozen `tokens` object. `DesignTokens.astro` emits it as one `:root { ... }` block through `toCssVariables()`.
- Every component reads colors only through `--color-*` custom properties. Convention tests reject raw colors outside `tokens.ts` and `palette.ts`, and reject the accent outside an allow list.
- `tests/unit/lib/design/tokens.test.ts` asserts 7:1 for text roles, 3:1 for non-text roles and the note color rules on the single color set.
- The cooking route (`src/pages/recetas/[slug]/cocinar.astro`) uses `BaseLayout` directly, with `showBrandHeader={false}`.
- `color-scheme: light` is declared in `src/styles/global.css`.

The contrast of the original Solarized Light colors on `base3` #FDF6E3, measured with `src/lib/color/contrast.ts`, is:

| Color | Hex | On base3 | On base2 | Usable as |
|---|---|---|---|---|
| base02 | #073642 | 12.05 | 10.61 | text |
| base01 | #586E75 | 4.99 | 4.39 | border only (fails 7:1) |
| base00 | #657B83 | 4.13 | 3.64 | border only |
| orange | #CB4B16 | 4.27 | 3.76 | fails 7:1 as accent |
| yellow | #B58900 | 2.98 | 2.62 | fails 3:1 |
| green | #859900 | 2.97 | 2.62 | fails 3:1 |
| cyan | #2AA198 | 2.93 | 2.58 | fails 3:1 |
| blue | #268BD2 | 3.41 | 3.00 | border only, borderline |
| red | #DC322F | 4.29 | 3.77 | border only |

## Goals / Non-Goals

**Goals:**

- One theme mechanism, reused by any future theme, with the contrast guarantees enforced by the same tests as the base tokens.
- Components stay theme-agnostic: no component gains theme-specific CSS.

**Non-Goals:**

- No user-selectable theme, no theme toggle and no dark theme (YAGNI; the audience benefits from a stable look).
- No theme for the home, recipe, style guide or not-found pages.
- No change to typography, spacing or layout in cooking mode.

## Decisions

### D1. Themes override colors only

`tokens.ts` gains `themes`, a deep-frozen record from theme name to `{ color: ThemeColors }`. `ThemeColors` is the type of `tokens.color`, so TypeScript rejects a theme that misses a role or note color, and the unit test checks the key sets at run time.

Alternative considered: a full token tree per theme. Rejected, because spacing and type must not drift between pages (KISS) and the spec limits themes to color.

The Solarized hex values live in `tokens.ts`, which is already exempt from the raw-values check. `palette.ts` keeps exactly the six brand primitives, as the brand spec requires.

### D2. Emission through a root attribute

`DesignTokens.astro` emits the base block `:root { ... }` and, for each theme, `:root[data-theme='<name>'] { ... }` with only the `--color-*` properties. A new pure function, `toThemeCss(themes)` in `src/lib/design/css-variables.ts`, builds those blocks from `tokenEntries`, so property names cannot diverge from the base names.

`BaseLayout` gains an optional `theme?: ThemeName` prop that renders `data-theme` on `<html>`. Setting the attribute on the root element, not on `<main>`, makes the body background, `<dialog>` backdrops and top-layer elements inherit the theme.

Alternatives considered:

- A separate CSS file per theme: rejected, because it duplicates emission logic and adds a request.
- A class on `<main>`: rejected, because the body background and `::backdrop` would stay on the brand colors.

### D3. Solarized Light values

| Role | Value | Origin | Check |
|---|---|---|---|
| `page` | #FDF6E3 | base3 | — |
| `surface` | #EEE8D5 | base2 | — |
| `text` | #073642 | base02 | 12.05 / 10.61 |
| `textMuted` | #36474D | base01 darkened | 8.99 / 7.92 |
| `accent` | #86300A | orange darkened | 7.98 / 7.02 |
| `onAccent` | #FDF6E3 | base3 | 7.98 on accent |
| `border` | #586E75 | base01 | 4.99 / 4.39 |
| `focus` | #073642 | base02 | 12.05 / 10.61 |
| `rating` | #8A6A00 | yellow darkened | 4.70 / 4.14 |

| Note | Background | Border | Text on bg | Border on bg / page |
|---|---|---|---|---|
| `important` | #F7EBC6 (yellow tint) | #8A6A00 (yellow darkened) | 10.93 | 4.26 / 4.70 |
| `grandma-secret` | #ECEFD0 (green tint) | #5F6E00 (green darkened) | 11.03 | 4.80 / 5.24 |
| `substitution` | #E0ECF4 (blue tint) | #1F6FA8 (blue darkened) | 10.82 | 4.48 / 5.00 |
| `food-safety` | #F9E1DA (red tint) | #B02A27 (red darkened) | 10.41 | 5.24 / 6.07 |
| `storage` | #DCEFEA (cyan tint) | #1D746C (cyan darkened) | 10.88 | 4.67 / 5.17 |

Orange was chosen over blue for the accent. It is warm, it fits a kitchen, and it stays close to the brand's icaco hue, so the primary button keeps its meaning. The ratios above were computed with the project's contrast function. The unit tests are the authority, and any value that fails them MUST be darkened along the same hue.

### D4. Contrast tests parameterized by theme

The existing assertions in `tokens.test.ts` move into a helper that takes a color set and a label. The helper runs with `tokens.color` labelled `base` and with each entry of `themes`, so failure messages read `solarized-light: text-muted on surface: 6.69:1`. A new `themes.test.ts` covers the key-set equality, the Solarized base colors and the luminance floor. Relative luminance is exported from `src/lib/color/contrast.ts` if it is not already exported.

### D5. Style guide and token reference

The style guide renders one extra swatch section per theme. The section is wrapped in an element with `data-theme='<name>'`, and the D2 selector also matches `[data-theme='<name>']` on any element, so the swatches use the theme's own colors. The reference renderer appends a `## theme: <name>` table for each theme. `pnpm design:reference` regenerates `.agents/skills/apply-design-system/references/tokens.md`.

The emitted selector is therefore `:root[data-theme='x'], [data-theme='x']`.

### D6. Accent convention unchanged

The accent allow list in `tests/helpers/conventions/accent-usage.ts` does not change. Cooking mode already uses the accent only through `Button` (primary) and `LowerThird`.

## Risks / Trade-offs

- [The orange accent is close to the `food-safety` red border, so a primary button could read as a warning] → The button keeps its text label and fill. The note always carries its label and icon, never color alone.
- [Darkened hues drift from "pure" Solarized] → This is accepted and documented in D3. The contrast rules for low-vision users outrank palette fidelity.
- [The `data-theme` attribute is missing when JavaScript is disabled] → The attribute is rendered server-side by `BaseLayout`, so it does not depend on scripts. An e2e test covers the no-JS cooking page.
- [The prior changes are not archived, so the MODIFIED deltas have no main spec to apply to] → Archive `add-design-system`, `add-branding` and `add-cooking-mode` before archiving this change.

## Migration Plan

This is a static site with no data migration. The deploy is the normal GitHub Pages build. Rollback means reverting the commit, because no stored state depends on the theme.
