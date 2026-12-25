# Proposal

## Why

The current brand mark has four shapes (roof, leaf, fruit and a highlight dot) and reads as busy at favicon size. The name `Casa Icaco` is plain text beside the mark, so the logo is not one artwork that can be saved, shared or placed on its own. A simpler mark and a bold wordmark in the same file give the brand one recognizable logo.

## What Changes

- Simplify `src/assets/brand/mark.svg` to three flat shapes (roof stroke, icaco fruit, leaf) and drop the highlight dot. It keeps using only palette primitives.
- Add a horizontal logo lockup `src/assets/brand/logo.svg`: the mark plus the name `Casa Icaco` set in Passion One Black (weight 900). The text is converted to outline paths, so the file renders the same everywhere without a font.
- Add a Node tool step to `pnpm brand:assets` that builds the lockup from the mark and the Passion One font file, and copies it to `public/logo.svg`.
- Add `@fontsource/passion-one` (exact version, build-time source of the glyphs) and a font-parsing library (exact version) as dev dependencies. The site does not load Passion One at runtime and does not use the Google Fonts link.
- Use the lockup in the site bar instead of mark plus text. The link keeps its accessible name `Casa Icaco, inicio`.
- Use the lockup, instead of the mark alone, in the 1200 × 630 share image. Favicons and the touch icon keep the mark alone, because the wordmark is unreadable at 32 px.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `brand-identity`: header and logo link, brand mark, share image, and a new requirement for the logo lockup.

## Impact

- Code: `src/assets/brand/mark.svg`, new `src/assets/brand/logo.svg`, `src/tools/brand/assets.ts`, a new pure builder `src/tools/brand/logo.ts`, `src/components/brand/BrandHeader.astro`.
- Generated files: `public/logo.svg`, `public/favicon.svg`, `public/favicon-32.png`, `public/apple-touch-icon.png`, `public/og-default.png`.
- Tests: `tests/integration/brand/mark.test.ts`, `tests/integration/brand/assets.test.ts`, a new `tests/integration/brand/logo.test.ts`, `tests/unit/tools/brand/`, and the header component and e2e checks.
- Docs: `AGENTS.md` architecture and glossary (lockup term).
- Dependencies: two dev dependencies, pinned to exact versions. No runtime dependency and no network request from the site.
- Ordering: archive after `add-branding`, so the MODIFIED requirements apply to existing ones.
