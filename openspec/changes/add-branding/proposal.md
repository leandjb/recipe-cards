# Proposal

## Why

The site has no identity yet. Older Colombian home cooks need to recognize the site at a glance, trust it, and read text that sounds like a grandmother teaching healthy cooking, not like a generic template. The design system, the recipes and every page reuse the brand, so it has to be defined, encoded and testable before any of them are built.

## What Changes

- Brand name `Casa Icaco`, after the icaco, a fruit of the Colombian Caribbean coast known for the traditional `dulce de icaco`. Slogan: `Recetas saludables con la sazón de las abuelas`.
- A vector brand mark (an icaco fruit with a leaf under a simple house roof), a header logo built from the mark plus the name set in the display typeface, an SVG favicon, PNG fallback icons and a default share image. ImageMagick generates the raster assets from the SVG mark.
- Six brand palette primitives (`icaco`, `harina`, `lino`, `espresso`, `nuez`, `hoja`) with AAA contrast for every text pairing, and a single light theme.
- Typefaces from Google Fonts under the SIL Open Font License, served from the site's own origin through pinned Fontsource packages: Fraunces for display text and Atkinson Hyperlegible Next for body text.
- Brand voice: Colombian Spanish, formal `usted`, the warm tone of a grandmother teaching healthy cooking. It is enforced by an automated voice checker: no informal second person, a Colombian lexicon (for example `calabacín`, not `calabacita`), no generic error tropes and short sentences.
- Default page metadata: title template, description, Open Graph tags with `es_CO` locale, and icons.
- A project skill, `write-casa-icaco-copy`, that teaches agents the voice. A brand chart in `.unslop-anything/chart.md` keeps the design review aligned with the brand.
- `AGENTS.md` updates: glossary, architecture, commands and skills index.

Depends on `add-agents-context-and-foundation`.

## Capabilities

### New Capabilities

- `brand-identity`: Name, slogan, mark, icons, share image, palette primitives, typefaces, light theme and default page metadata.
- `brand-voice`: Spanish (Colombia) voice and tone rules, Colombian lexicon, and the automated voice checks applied to every piece of user-facing copy.

### Modified Capabilities

None.

## Impact

- **New code:**
  - `src/lib/color/contrast.ts`, `src/lib/brand/palette.ts`
  - `src/lib/copy/voice.ts`, `src/lib/copy/lexicon.ts`
  - `src/components/brand/BrandHeader.astro`, `src/components/brand/SeoHead.astro`
  - `src/assets/brand/mark.svg`
  - `src/tools/brand/assets.ts`
  - generated files in `public/`
- **Modified code:** `src/lib/copy/es-co.ts`, `src/layouts/BaseLayout.astro`, `package.json` (new `brand:assets` script).
- **Dependencies (exact versions):** `@fontsource-variable/fraunces`, `@fontsource-variable/atkinson-hyperlegible-next`.
- **Documentation:** `AGENTS.md`, new skill `.agents/skills/write-casa-icaco-copy/`, `.unslop-anything/chart.md`.
- **Downstream:** `add-design-system` builds semantic tokens on the palette primitives and the contrast function. `add-yaml-recipes` applies the voice checker to recipe text.
