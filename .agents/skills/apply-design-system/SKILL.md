---
name: apply-design-system
description: "Use this skill when creating or changing any Casa Icaco page, layout or component, or when choosing colors, font sizes, spacing, icons, buttons, chips, notes or the lower third — even if the request only says 'style', 'look' or 'UI'."
compatibility: Requires Docker and the project container.
---

# Apply the Casa Icaco design system

Pages are composed from the shared components in `src/components/ui/` and styled only with the design tokens in `src/lib/design/tokens.ts`. The audience is older home cooks on phones in the kitchen: large text, large targets, calm colors.

## Which component

| Need                                      | Component                       | Notes                                                                    |
| ----------------------------------------- | ------------------------------- | ------------------------------------------------------------------------ |
| The main action of a page                 | `Button variant="primary"`      | At most one per page. Pass `href` for navigation.                        |
| Any other action                          | `Button` (secondary by default) | Renders `button type="button"` without `href`.                           |
| Multi-select filter                       | `CheckboxChip`                  | Native checkbox; checked state is inverted fill plus a check icon.       |
| Ingredient checklist row                  | `Checkbox`                      | 2rem box; the whole row is the hit area.                                 |
| Tip, warning or storage advice            | `Note type="..."`               | `important`, `grandma-secret`, `substitution`, `food-safety`, `storage`. |
| Difficulty from 1 to 5                    | `DifficultyRating level={n}`    | Stars, visible word and an accessible sentence.                          |
| A cooking method                          | `CookingMethod method="..."`    | Icon plus Spanish label from the catalog.                                |
| Caption bar at the bottom of cooking mode | `LowerThird`                    | Label in the default slot, buttons in the `actions` slot.                |
| An icon                                   | `Icon name="..."`               | Decorative unless `label` is given.                                      |

## Defaults

- One primary action per page. Everything else is secondary.
- Notes always carry their type, so the label names the meaning, not only the color.
- Icons always sit next to text. A lone icon needs a `label`.
- Phones held sideways match `compactHeight` from `src/lib/design/tokens.ts`. Media queries cannot read custom properties, so copy that exact string.
- Spanish text comes from `src/lib/copy/es-co.ts`; use the `write-casa-icaco-copy` skill for wording.
- The brand lockup sizes the mark to `1lh` of the name. The name's font size and line height go on the link that holds both, so the mark and the name share one line box and one vertical center.
- Read `references/tokens.md` only when you need exact token names and values.

## Colors

- Use the color roles only, such as `var(--color-text)`. Each role names what the color is for.
- A color theme overrides the color roles of one page. The page selects it with the `theme` prop of `BaseLayout`, such as the cooking page.
- Components MUST NOT branch on the theme. Do not name a theme, write theme-specific CSS or select on `data-theme` inside a component.

## Depth and shape

- Use the `rule` color role with `--size-rule-width` for decorative separators only. It MUST NOT color text or the boundary of an interactive control; controls keep the `border` role.
- Use the radius scale: `--radius-control` for buttons, checkboxes, notes and panels, `--radius-media` for photos, and `--radius-pill` for chips and badges.
- Add no shadows and no hover scaling. Separate with space and rules, and mark hover or focus with a thicker underline or a color change.
- Group a page into full-width `surface` bands and ruled sections instead of boxed cards.

## Checks

```sh
docker compose run --rm app pnpm test:unit        # raw values, accent and emoji conventions
docker compose run --rm app pnpm test:integration # components, icons, style guide coverage
docker compose run --rm app pnpm test:e2e         # touch targets, focus ring, accessibility
docker compose run --rm app pnpm lint:slop        # AI-look patterns
```

After changing tokens, run `pnpm design:reference` and commit `references/tokens.md`. After adding an icon or a variant, show it on the style guide at `/guia-de-estilo/`.

## Gotchas

- The accent color is reserved for the primary button, the lower third and the brand name. The convention check fails anywhere else.
- No raw colors or font sizes in `src/`. Use `var(--color-...)` and `var(--font-size-...)`.
- No text below 18 px (`--font-size-small`).
- Every interactive element is at least 48 x 48 px. Links inside running text are the only small targets.
- No shadows, no hover scaling, no emoji, no tracked uppercase labels. The flat-depth convention check fails on a shadow or a scale on hover.
- Icons injected with `set:html` do not get Astro scope attributes; style them with `:global(...)`.
