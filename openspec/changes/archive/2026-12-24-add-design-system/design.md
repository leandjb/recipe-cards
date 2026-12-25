# Design

## Context

See `proposal.md` for motivation. This change builds on:

- the foundation: test levels, e2e helpers, convention checks and `lint:slop`;
- branding: palette primitives in `src/lib/brand/palette.ts`, `contrastRatio()` in `src/lib/color/contrast.ts`, Fontsource typefaces, `BaseLayout.astro`, and the voice checker over the copy module.

The audience is older Colombian home cooks on phones, tablets and desktops, in both orientations. The `unslop-anything` editorial style fits recipes: serif headlines, comfortable measure, no shadows, no ornaments.

## Goals / Non-Goals

**Goals:**

- Tokens are data in TypeScript, emitted to CSS, and every accessibility guarantee is a unit test.
- Components use native elements first (`button`, `a`, `input type="checkbox"`, `label`) so behavior and accessibility come from the platform (KISS).
- Usage rules that keep the interface calm (reserved accent, one primary action, no raw values) are convention tests, not guidelines.

**Non-Goals:**

- No catalog, recipe or cooking-mode pages; later changes compose them from these parts.
- No dark theme; no client-side framework; no visual-regression baselines.

## Decisions

### D1. Token source and CSS emission

`src/lib/design/tokens.ts` exports a frozen `tokens` object built from the brand palette. `src/lib/design/css-variables.ts` exports `toCssVariables(tokens): string`, a pure, unit-tested function that flattens nested keys into kebab-case custom properties (`color.note.grandmaSecret.background` → `--color-note-grandma-secret-background`). `src/components/ui/DesignTokens.astro` renders `<style is:global>:root{…}</style>` from it inside `BaseLayout.astro`. A single TypeScript source is DRY, and tests import the same object.

- *Alternative:* a hand-written `tokens.css` parsed by tests. Rejected: two representations would drift.

**Color roles**

| Role | Value | Guarantee |
|---|---|---|
| `page` | `harina` #FAF6EF | Background |
| `surface` | `lino` #F1E9DC | Background |
| `text` | `espresso` #2B231D | 14.3:1 on `page`, 12.8:1 on `surface` |
| `text-muted` | `nuez` #54483F | 8.2:1 on `page`, 7.3:1 on `surface` |
| `accent` | `icaco` #7D3350 | 7.9:1 on `page`, 7.1:1 on `surface` |
| `on-accent` | #FFFFFF | 8.5:1 on `accent` |
| `border` | #857463 | 4.2:1 on `page`, 3.7:1 on `surface` |
| `focus` | `espresso` #2B231D | 14.3:1 on `page` |
| `rating` | #9A6510 | 4.6:1 on `page`, 4.1:1 on `surface` |

**Note colors**

| Note type | Background | Border | Text on background | Border on background / on page |
|---|---|---|---|---|
| `important` | #FBE7B8 | #9A6510 | 12.7:1 | 4.1:1 / 4.6:1 |
| `grandma-secret` | #E4EBD9 | `hoja` #4E6535 | 12.6:1 | 5.3:1 / 6.0:1 |
| `substitution` | #E1EAF2 | #3B6687 | 12.7:1 | 5.0:1 / 5.7:1 |
| `food-safety` | #F7E0DA | #A2402C | 12.2:1 | 5.0:1 / 5.9:1 |
| `storage` | #E7E9EC | #556574 | 12.7:1 | 4.9:1 / 5.6:1 |

The note `important` border reuses the `rating` value on purpose (warm gold). It stays distinct from the other note borders, as the spec requires.

**Typography**

- Families come from branding: `--font-display` (Fraunces) for headings, `--font-body` (Atkinson Hyperlegible Next) for everything else.
- Sizes use a 1.25 ratio from a 1.25rem (20 px) base: `size-small` 1.125rem (18 px, the floor), `size-0` 1.25rem, `size-1` 1.5625rem, `size-2` 1.953rem.
- `size-3` is `clamp(1.953rem, 1.6rem + 1.6vw, 2.441rem)` and `size-4` is `clamp(2.441rem, 1.9rem + 2.4vw, 3.052rem)`.
- Line heights: body 1.6, headings 1.15. Text measure: `65ch`.
- Weights in use: 400 and 700 for body; 600 for display.

**Space, radius, size, motion**

- **Space:** `2xs` .25rem, `xs` .5rem, `s` .75rem, `m` 1rem, `l` 1.5rem, `xl` 2rem, `2xl` 3rem, `3xl` 4rem.
- **Radius:** `control` .25rem, `media` .5rem. No shadows.
- **Size:** `touch-min` 3rem, `control-primary` 3.5rem, `checkbox-box` 2rem, `focus-width` 3px, `focus-offset` 2px, `border-width` 2px, `lower-third-band` .5rem.
- **Motion:** `duration` 150ms. A global rule sets durations to 0 under `prefers-reduced-motion: reduce`.
- **Media:** `compact-height` is `(orientation: landscape) and (max-height: 500px)`. It is exported as a string constant, used in component styles, and unit-tested with a viewport matcher helper.

### D2. Shared domain catalogs

`src/lib/domain/` holds ordered, frozen catalogs with English ids. Spanish labels live in the copy module, keyed by id:

- `difficulty.ts`: levels 1–5 and `difficultyLabelKey(level)`, which throws outside 1–5.
- `note-types.ts`: `important`, `grandma-secret`, `substitution`, `food-safety`, `storage`, each with an icon name.
- `equipment.ts`: `stove`, `oven`, `air-fryer`, `grill`, `pressure-cooker`, `microwave`, with Spanish labels `Estufa`, `Horno`, `Freidora de aire`, `Parrilla`, `Olla a presión` and `Microondas` in the copy module.
- `cooking-methods.ts`: the twelve methods, each with an icon name and the equipment id it requires (none for `no-cook`). The equipment field is consumed later by the catalog filter.

These catalogs are domain data, not design, but the components need them first. `add-yaml-recipes` adds flavors, meal types, diets and units next to them.

### D3. Components

All components live in `src/components/ui/` as `.astro` files with scoped styles that reference only tokens:

| Component | Element and behavior |
|---|---|
| `Button` | `a` when `href` is given, otherwise `button type="button"`; props `variant` (`primary`/`secondary`), `disabled`, `icon?`; label from the default slot |
| `CheckboxChip` | `label` > `input type="checkbox"` (visually styled, never `display:none`) + check `Icon` + text; checked state uses `text` background and `page` text (inverted) plus the icon |
| `Checkbox` | `label` row, at least `touch-min` tall, with a 2rem box |
| `Note` | `div role="note"` with `Icon` (aria-hidden), label in bold `text` color, slot content; colors from `note-<type>` tokens; 4px start border |
| `DifficultyRating` | five `Icon`s (`star-filled` / `star-outline`, `rating` color, aria-hidden) + visible word + `span.visually-hidden` with the accessible sentence |
| `CookingMethod` | `Icon` + label |
| `LowerThird` | `div` grid: `.5rem` accent band, label slot, actions slot; `surface` background |
| `Icon` | inlines the SVG file (`?raw` import) and sets `aria-hidden="true"` or `role="img"` plus `aria-label` |

Typed props with literal unions catch invalid values at type-check time. Runtime guards throw at build time for values coming from content.

### D4. Icon set

Custom outline icons in `src/assets/icons/<name>.svg`: 24 × 24, 2 px stroke, round caps and joins, `stroke="currentColor"`, `fill="none"`.

- **Cooking methods:** one per method.
- **Notes:** `alert` (important), `spoon-heart` (grandma secret), `swap` (substitution), `hand-wash` (food safety), `jar` (storage).
- **UI:** `star-filled`, `star-outline`, `timer`, `clock`, `chevron-left`, `chevron-right`, `check`, `plus`, `minus`, `close`, `external-link`, `flag`.

The icon conformance test parses every file. No icon library is added: few libraries draw an air fryer, pressure cooker or steamer, and a single hand-drawn set keeps one consistent stroke style.

### D5. Global styles

`src/styles/global.css`:

- **Reset and base:** `box-sizing`, `body` margin 0, `body` font and colors from tokens, `color-scheme: light`.
- **Headings:** display family and `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
- **Links:** underlined, `text` color, thicker underline on hover. They never use the accent, which is reserved.
- **Utilities:** a `:focus-visible` outline from tokens, a reduced-motion override, `img { max-width: 100%; height: auto; }` and a `.visually-hidden` utility.

### D6. Convention checks

New checkers in `tests/helpers/conventions/`, each with fixture-based unit tests and a repository-wide test:

- **`raw-values.ts`:** in `src/**/*.{astro,css,ts}` (excluding `src/lib/design/tokens.ts`, `src/lib/brand/palette.ts` and `src/assets/**`), flags `#[0-9a-fA-F]{3,8}\b`, `rgb(`, `rgba(`, `hsl(`, and `font-size:` values that are not `var(--…)` or `calc(` expressions over variables.
- **`accent-usage.ts`:** flags `--color-accent` outside `src/components/ui/Button.astro`, `src/components/ui/LowerThird.astro`, `src/components/brand/BrandHeader.astro` and the token emitter.
- **`no-emoji.ts`:** flags `\p{Extended_Pictographic}` in `src/**`.

### D7. End-to-end helpers

New helpers in `tests/helpers/e2e/`, reused by later changes (DRY):

- **`expectTouchTargets(page)`:** visible `a`, `button`, `summary` and `[role=button]` elements, plus the `label` of each checkbox, must measure at least 48 × 48. An `a` whose closest block ancestor is `p` or `li` running text is exempt.
- **`expectFocusRing(page, selector)`:** focuses the element with the Tab key and checks the outline width (≥ 3px) and color (equals the `focus` token).
- **`expectAtMostOnePrimaryAction(page)`:** counts visible `.button--primary` elements; the style guide is exempt.

### D8. Style guide page

`src/pages/guia-de-estilo.astro` is a Spanish URL; route names are the documented exception. It renders:

- **Token sections:** swatches with hex value and computed contrast via `contrastRatio()`, type samples and space bars.
- **Component sections:** every variant listed in the spec.
- **Metadata:** `<meta name="robots" content="noindex">`, and it is never linked from navigation.
- **Copy:** headings come from `copy.styleGuide`.

The integration test renders the page with the Container API and counts variants against the catalogs and the icon directory, so adding an icon without showing it fails the test.

### D9. `apply-design-system` skill

`.agents/skills/apply-design-system/SKILL.md`:

- **Description:** "Use this skill when creating or changing any Casa Icaco page, layout or component, or when choosing colors, font sizes, spacing, icons, buttons, chips, notes or the lower third — even if the request only says 'style', 'look' or 'UI'."
- **Body:**
  - a component decision table: which component for which need;
  - defaults: one primary action, typed notes, icons always with text, `compact-height` for landscape phones;
  - the checks to run;
  - gotchas: accent reserved; no raw values; 18 px floor; 48 px targets; no shadows, no emoji, no tracked uppercase labels; inline links are the only small targets.
- **Reference file:** `references/tokens.md` is a generated table that `tests/integration/design/skill-reference.test.ts` compares with the token source, so it never drifts. It is loaded only when choosing exact values.

## Risks / Trade-offs

- **[Large base size reduces content density on desktop]** → Intended for the audience. The 65ch measure and multi-column layouts on wide screens compensate.
- **[The raw-values regex flags legitimate hex strings, such as anchors]** → The rule is scoped to style contexts in `.astro` and `.css` files, plus TypeScript files under `src/components/` and `src/client/`. Fixtures document what is flagged.
- **[Hand-drawn icons may be inconsistent]** → The conformance test enforces grid, stroke and color. The style guide audits render them all side by side for agents reviewing with `unslop-anything`.
- **[Emitting tokens in a global style block adds bytes to every page]** → It is small (a few hundred bytes compressed) and saves a separate request.
