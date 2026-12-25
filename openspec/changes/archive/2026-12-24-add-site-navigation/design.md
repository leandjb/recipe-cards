# Design

## Context

See `proposal.md` for motivation. Current state:

- `BaseLayout` renders `<BrandHeader />` and then its slot. `PageLayout` puts the skip link, `<main>` and the footer inside that slot, so the skip link follows the header in DOM order. `CookingPage` sets `showBrandHeader={false}` and has no skip link.
- `BrandHeader.astro` renders the mark (48 px box) and the name (`--font-size-2`, about 31 px, line height 1.15, so the line box is about 36 px). Below them it renders the slogan as a paragraph. The 12 px height mismatch and the different centers are what make the lockup look loose.
- `src/pages/index.astro` has `h1` `Recetas saludables`, a lead paragraph, and a filter aside that is sticky at `inset-block-start: var(--space-m)` on wide screens.
- The accent allow list already includes `BrandHeader.astro`, so the current-section indicator can use the accent without a convention change.
- `tests/e2e/home.test.ts` asserts that the header contains the slogan. That assertion changes with this design.

## Goals / Non-Goals

**Goals:**

- A recognisable, always-reachable way back to the recipes for older cooks, labeled with a word and not only a logo.
- A lockup whose harmony is measured by e2e tests, not judged by eye.
- No loss of vertical space on phones held sideways.

**Non-Goals:**

- No search box, no menu, and no links to the style guide (YAGNI, and the style guide spec forbids linking it).
- No visual restyle of colors, radii or shadows. That belongs to `refresh-visual-style`.
- No change to cooking mode.

## Decisions

### D1. One component for the site bar

`BrandHeader.astro` stays the single header component, so the accent allow list and the existing tests keep their target. Its markup becomes:

```text
<header class="site-bar">
  <nav aria-label="Principal">
    <a class="site-bar__home" aria-label="Casa Icaco, inicio">[mark][Casa Icaco]</a>
    <a class="site-bar__link" href="/recipe-cards/#recetas" aria-current?>Recetas</a>
  </nav>
</header>
```

The component takes an optional `current?: 'recipes'` prop. `PageLayout` forwards a `navCurrent` prop from the page, and only `index.astro` sets it. Alternative considered: deriving the current state from `Astro.url`. Rejected, because the catalog link carries a fragment and the explicit prop is simpler to test with the Container API (KISS).

```text
PHONE 390                               DESKTOP 1440
+---------------------------------+     +--------------------------------------------------+
| (mark) Casa Icaco      Recetas  |     | (mark) Casa Icaco                        Recetas |
|                        ======   |     |                                          ======  |
+---------------------------------+     +--------------------------------------------------+
```

The bar content is centered at the same maximum inline size as `.page-main` (75rem), so the lockup lines up with the page content.

### D2. Lockup geometry

The mark box size is set to `1lh` of the name. The name keeps `--font-size-2` and `--font-line-height-heading`. The mark is a flex item with `block-size: 1lh; inline-size: 1lh` inside a container whose `font-size` and `line-height` equal the name's, and `align-items: center`. The link keeps `min-block-size: var(--size-touch-min)`, so the touch target stays at least 48 px. The e2e test measures `getBoundingClientRect()` of the `svg` and of the name `span`, and compares the heights and the centers within 2 px.

Alternative considered: a fixed `rem` size for the mark. Rejected, because it drifts from the name whenever the type scale changes.

### D3. Sticky bar, compact height and focus

- `.site-bar { position: sticky; inset-block-start: 0; z-index: 1; }`, padded with `--safe-top`, `--safe-left` and `--safe-right`.
- `@media (orientation: landscape) and (max-height: 500px)` (the `compactHeight` condition) sets `position: static`.
- A new size token, `size.siteBar`, holds the bar block size (`4.5rem`, that is 48 px target plus `--space-s` padding on both sides, rounded up).
- `global.css` sets `html { scroll-padding-block-start: calc(var(--size-site-bar) + var(--safe-top) + var(--space-s)); }`, and resets it to `var(--space-s)` at compact height. Scroll padding covers both fragment navigation and the browser's focus scrolling, which satisfies the Focus Not Obscured requirement without script.
- The sticky catalog filter aside moves to `inset-block-start: calc(var(--size-site-bar) + var(--space-m))`.

Alternative considered: hiding the bar on scroll down and showing it on scroll up. Rejected, because the motion and the disappearing control confuse the audience, and it needs script.

### D4. Skip link order

`BaseLayout` gains a named slot, `before-header`, rendered before `BrandHeader`. `PageLayout` moves the skip link into that slot. Cooking pages, which have no skip link, are unaffected. The integration test asserts the DOM order, and the e2e test asserts the first Tab.

### D5. Home introduction

`index.astro` gets an introduction `<section class="home-intro">` with:

- the mark, inline, decorative and `aria-hidden`, at `--font-size-4` scale;
- `h1` = `copy.brand.slogan`;
- the existing `copy.catalog.lead`.

The catalog becomes `<section id="recetas" aria-labelledby="recetas-title">` with `h2#recetas-title` = `copy.catalog.title`. The introduction adds no raster image, so the image budget is unchanged.

### D6. Copy

New entries in `src/lib/copy/es-co.ts`: `nav.label` = `Principal` and `nav.recipes` = `Recetas`. Both pass the voice check.

## Risks / Trade-offs

- [The sticky bar takes about 72 px of a 568 px phone screen] → It is static at compact height, it is a single short row, and the shell responsive audit at 320 × 568 still runs.
- [Two links go to the same page, so a screen reader hears the home twice] → They have distinct names and destinations (`/` against `#recetas`), and the label `Recetas` is the explicit wayfinding cue the audience needs.
- [`1lh` support] → It is supported by all evergreen browsers since 2023, and the headless Chromium used by e2e supports it. If it is unsupported, the mark falls back to the `min-block-size` box, which is still usable.
- [A `#recetas` link from a recipe page drops the filter query] → This is intended: the bar link always opens the full catalog. The browser Back button still restores filtered results through the URL selection parameters.

## Migration Plan

This is a static site with no stored state. Rollback means reverting the commit.
