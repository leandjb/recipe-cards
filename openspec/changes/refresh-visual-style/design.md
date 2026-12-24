# Design

## Context

See `proposal.md` for motivation. Current state:

- One radius role (`control` 0.25rem) is used by buttons, cards, notes, checkboxes and the lower third. `media` (0.5rem) is barely used, and chips borrow `--size-touch-min` as a pill radius.
- `RecipeCard` is a `surface` box with a 2 px `border` outline. `CatalogFilters` separates `details` groups with a 2 px `border`. No style declares a shadow today.
- `.unslop-anything/chart.md` sets the style to "editorial on web". It defines depth as none, separation by rules and space, no shadowed cards and no ornaments. Its "one radius everywhere, boxed and shadowed cards" pattern is a listed tell.
- `add-site-navigation` provides the sticky site bar and the home introduction. `add-cooking-theme` provides `themes` and the per-theme contrast helper.
- The accent allow list stays unchanged. Personality comes from type, color fields and shape, not from spreading the accent.

## Goals / Non-Goals

**Goals:**

- A modern, editorial look whose properties are asserted by tests (computed styles and convention checkers), not judged by eye.
- No loss of any contrast, touch-target or reduced-motion guarantee.

**Non-Goals:**

- No new colors in the brand palette, no per-flavor colors and no gradients.
- No ornaments, textures or decorative illustrations. The editorial style forbids them, and the brand mark in the introduction is the brand, not an ornament.
- No change to cooking-mode layout. Cooking mode picks up only the radius and the `rule` role through tokens.
- No card hover animations.

## Decisions

### D1. Token additions

| Token | Base | `solarized-light` | Note |
|---|---|---|---|
| `color.rule` | #C8B9A6 | #93A1A1 (base1) | 1.78 / 1.59 on page / surface (base); 2.48 / 2.18 (theme) |
| `size.ruleWidth` | `1px` | — | themes do not override sizes |
| `radius.control` | `0.5rem` (was 0.25rem) | — | |
| `radius.media` | `0.75rem` (was 0.5rem) | — | |
| `radius.pill` | `999rem` | — | replaces `--size-touch-min` as chip and badge radius |

The `rule` role joins the color roles, so the theme key-equality test forces `solarized-light` to define it. The contrast helper gains a `rule` assertion with its own floor (1.4:1, and below `border`), separate from the text and non-text sets. The style guide shows `rule` measured against `page`.

Alternative considered: a `color-mix()` expression for `rule`. Rejected, because the contrast tests and the style guide compute ratios from hex values.

### D2. Flat-depth convention checker

A new `tests/helpers/conventions/flat-depth.ts` follows the shape of `raw-values.ts`. It scans the same style regions of `.astro`, `.css` and client `.ts` files and reports:

- `box-shadow` or `text-shadow` with any value other than `none`;
- `transform` containing `scale(` on a line inside a rule whose selector has `:hover` or `:focus`.

It has fixture-based unit tests like the other checkers, and one repository test in `tests/unit/conventions/design-conventions.test.ts`.

Alternative considered: relying only on `pnpm lint:slop`. Rejected, because that detector is advisory and does not fail on every case the spec forbids.

### D3. Editorial recipe card

```text
+---------------------------+
|  photo, 4:3, radius media |
+---------------------------+
Arroz con pollo              <- display font, size-1, text
(stars) Fácil                <- DifficultyRating unchanged
45 minutos · Salado · Ácido  <- text-muted, one line
(Bajo en carbohidratos)      <- pill badge, border role
```

- Remove the `surface` background and the 2 px border from `.recipe-card`. The whole-card link overlay (`::after`) stays.
- Join duration and flavors into one meta paragraph in `text-muted`. The copy separator ` · ` already exists.
- Hover and focus-within thicken the title underline from 1 px to `--size-border-width`. There is no transform.
- The grid gap grows to `--space-xl` vertically, because space replaces the box as separator.

### D4. Filters, site bar, introduction and footer

- Filter `details` use `border-block-end: var(--size-rule-width) solid var(--color-rule)`, and the last group has none. Chips use `--radius-pill`. The summary row and the chip outlines keep the 3:1 `border` role, because they are interactive.
- The site bar gets `background: var(--color-page)` and a bottom rule.
- The home introduction is a full-width band. `<main>` becomes full width, and the content column (`min(100%, 75rem)` with safe-area padding) moves to an inner `.page-column` wrapper. `PageLayout` gains an `intro` named slot, rendered inside `<main>` before the column as a `surface` band whose inner wrapper reuses `.page-column`. The `h1` therefore stays inside the main landmark, and both columns share one left edge, as the spec requires.
  - Alternative considered: `margin-inline: calc(50% - 50vw)` on the band. Rejected, because `100vw` includes the scrollbar width and ignores safe-area padding, which causes horizontal overflow.
- The footer becomes a full-width `surface` band with an inner column. It shows `copy.brand.name` in `--font-display`, with the `text` color and not the accent, followed by the credit link. Bottom padding keeps `max(var(--space-m), var(--safe-bottom))`.

### D5. Recipe page

`RecipeHero` applies `--radius-media` to the picture. The recipe page wraps each main section in an element that receives `border-block-start: var(--size-rule-width) solid var(--color-rule)` and `padding-block-start: var(--space-xl)`. The first section has no rule. Notes keep their typed colored box, because a note is a callout and not a card.

## Risks / Trade-offs

- [Without a box, cards on a phone could run together] → A larger vertical gap, the rounded photo as a strong visual anchor and the display title separate items. The touch-target and audit e2e tests still run.
- [The hairline `rule` is low contrast] → It is used only for decorative separators. Interactive boundaries keep the `border` role at 3:1 or more, and the spec forbids `rule` on controls.
- [A larger control radius changes the look of every button and of the lower third] → Snapshot-free tests check only the computed radius. The style guide e2e audits catch focus-ring and overflow regressions.
- [The applied order depends on two in-flight changes] → The proposal requires `add-cooking-theme` and `add-site-navigation` to be applied first. Task 1.1 fails clearly if `themes` or the site bar is missing.

## Migration Plan

This is a static site with no stored state. Rollback means reverting the commit.
