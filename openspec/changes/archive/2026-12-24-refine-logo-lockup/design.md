# Design

## Context

See `proposal.md` for motivation. Current state:

- `src/assets/brand/mark.svg` is a 64 × 64 SVG with four shapes: a roof stroke (`espresso`), a leaf (`hoja`), a fruit circle (`icaco`) and a highlight dot (`harina`).
- `src/tools/brand/assets.ts` copies the mark to `public/favicon.svg` and rasterizes it with `rsvg-convert` and ImageMagick into the 32 px favicon, the 180 px touch icon and the 1200 × 630 share image.
- `BrandHeader.astro` shows the inline mark and the name as a Fraunces text span. The `brand-identity` spec requires the mark to be decorative inside a link named `Casa Icaco, inicio`.
- The `brand-identity` spec requires typefaces to be served from the site origin and forbids Google Fonts requests. This change keeps that rule.
- The palette has six primitives: `icaco`, `harina`, `lino`, `espresso`, `nuez`, `hoja`.

## Goals / Non-Goals

**Goals:**

- One minimal mark that stays legible at 32 px.
- One logo file that contains the mark and the bold name, saved as SVG.
- Reproducible output from a single command, checked by tests.

**Non-Goals:**

- Changing the palette, the Fraunces and Atkinson typefaces, or any other page text.
- Loading Passion One in the browser.
- A vertical lockup, a dark variant or an animated logo (YAGNI).

## Decisions

### D1. Minimal mark

Remove the highlight dot. Keep the roof stroke, the fruit circle and the leaf, with the same palette roles (`espresso`, `icaco`, `hoja`) on a transparent background. Round caps and joins stay, so the shapes match the rounded Passion One letters. The mark keeps its 64 × 64 `viewBox`, so the favicon and the lockup both scale it without redrawing.

Alternative: drop the leaf as well. The leaf is the only `hoja` color, which ties the logo to the palette and distinguishes the fruit from a plain dot, so it stays.

### D2. Wordmark as outlines, not live text

The lockup draws `Casa Icaco` as `path` elements generated from the Passion One 900 glyphs. A live `text` element would need the font installed wherever the SVG is opened (as an image, in a messaging app, or in `rsvg-convert`), and would fall back to another face. Outlines make the file self-contained.

Alternative: embed the font as a base64 `@font-face` in the SVG. It makes the file large, still fails in `<img>` contexts on some renderers, and breaks the "no `@font-face`" scan.

Two-tone wordmark: `Casa` in `espresso` and `Icaco` in `icaco`, which matches the fruit color. Both reach at least 7:1 on `harina` (existing palette tests).

### D3. Google Fonts link is replaced by a pinned package

The user suggested the Google Fonts `<link>`. The site must not call third parties (existing spec) and Docker builds must be reproducible, so the font comes from `@fontsource/passion-one` at an exact version, the same way Fraunces and Atkinson are installed. It is a dev dependency, because only the generator reads it. Its license is the SIL Open Font License, like the other fonts.

### D4. Generator

- `src/tools/brand/logo.ts` holds a pure builder `buildLogoSvg({ markShapes, wordmarkPaths, ... })` that returns the SVG string. It receives glyph path data and the mark, and does no I/O.
- A small loader reads the Passion One 900 font file, parses it with a pinned font library (`opentype.js` or an equivalent that reads the `woff` files of Fontsource), and returns the path data for `Casa` and `Icaco`, with kerning applied and a fixed number of decimals so output is stable.
- `assets.ts` calls both, writes `src/assets/brand/logo.svg` and copies it to `public/logo.svg`. The command stays `pnpm brand:assets`.
- Layout: the mark sits at the left, scaled to the cap height of the wordmark plus a small gap, and the text baseline aligns with the base of the fruit. Numbers live in named constants in `logo.ts`.

Alternative: draw the logo by hand in a vector editor and commit it. It cannot be reproduced or tested against the font, so text drift would go unnoticed.

### D5. Where the lockup is used

- **Site bar:** inline `logo.svg` (the existing SVG import) with `aria-hidden="true"`, height set from a design token, and the link `aria-label` unchanged. The `.site-bar__name` span is removed. Tests that expect the name text in the header read the link name instead.
- **Share image:** `shareImageArgs` rasterizes `logo.svg` centered on `harina`. The lockup is wide, so it is rasterized at 840 px wide.
- **Favicon, touch icon:** mark only, unchanged pipeline.

### D6. Tests

- Mark: palette-only paint, square `viewBox`, `title`, at most three drawn shapes, no gradient, filter or shadow element.
- Lockup: palette-only paint, `title`, no `text` element, `viewBox` wider than tall, at least one `path` per letter group, and byte equality with the builder output for the current font (reproducibility).
- Unit: `buildLogoSvg` with fake glyph paths, asserting structure and colors.
- Header: the link has the name `Casa Icaco, inicio`, the lockup is `aria-hidden`, and the touch target is at least 48 px at the six audited viewports.
- Build output: no Passion One `@font-face` and no Google Fonts reference.

## Risks / Trade-offs

- [Outlined text is not selectable or translatable.] → The link has an accessible name, and the logo is an image by nature.
- [The font library adds a dev dependency and may lack types.] → Pin it exactly, and add a local type declaration under `src/tools/brand/` only if the package ships none.
- [A wide lockup may overflow the site bar at 320 px.] → Size by height with `max-inline-size: 100%`, and the responsive e2e test checks no horizontal overflow.
- [`public/og-default.png` must stay under 150 KB.] → The existing assets test checks the size; the flat shapes compress well.
- [The `brand-identity` requirements exist only in the unarchived `add-branding`.] → Archive this change after it.
