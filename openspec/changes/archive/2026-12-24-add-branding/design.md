# Design

## Context

See `proposal.md` for motivation. This change builds on `add-agents-context-and-foundation`:

- the container image ships ImageMagick 7;
- `src/lib/copy/es-co.ts` holds all Spanish copy;
- `BaseLayout.astro` renders every page;
- the English-only check exempts `src/lib/copy/`;
- `AGENTS.md` integrity tests fail on stale documentation.

Constraints from the user:

- The brand is `Casa Icaco` with a slogan about the grandmothers' `sazón`.
- The voice is a grandmother teaching healthy cooking, formal but warm.
- Fonts come from Google Fonts with no paid license.
- Light theme only, with a palette that does not tire the eyes.
- No AI-generated images. ImageMagick may process images.

## Goals / Non-Goals

**Goals:**

- Every brand decision is data in TypeScript or an SVG file, and is checked by tests.
- The voice is machine-checkable where possible and teachable to agents through a skill where not.

**Non-Goals:**

- Semantic design tokens, components and the style guide belong to `add-design-system`.
- No trademark registration. Clearance at the Colombian SIC is a business task outside this repository.
- No dark theme (YAGNI; explicit user decision).

## Decisions

### D1. Name, slogan and copy keys

- **Slogan:** `Recetas saludables con la sazón de las abuelas`. It keeps the user's wording, adds the healthy promise, and uses the feminine `la sazón`, the common form in Colombia.
- **Copy module:** `src/lib/copy/es-co.ts` gains a `brand` namespace (`name`, `slogan`, `homeLinkLabel: 'Casa Icaco, inicio'`) and a `meta` namespace (`titleSeparator: ' · '`, `defaultDescription`).
- **Title template:** a pure function `pageTitle(page?: string)` in `src/lib/brand/title.ts` builds titles from those keys and is unit-tested.

### D2. Palette primitives and contrast function

- `src/lib/color/contrast.ts` exports `relativeLuminance(hex)` and `contrastRatio(a, b)`, implementing the WCAG 2.x formula. The design system reuses it (DRY).
- `src/lib/brand/palette.ts` exports the six primitives as a frozen record. Verified ratios:

| Pairing | Ratio |
|---|---|
| `espresso` on `harina` | 14.3:1 |
| `nuez` on `harina` | 8.2:1 |
| `icaco` on `harina` | 7.9:1 |
| white on `icaco` | 8.5:1 |
| `espresso` on `lino` | 12.8:1 |
| `nuez` on `lino` | 7.3:1 |

- `nuez` is darkened from the explored #5F5248 (7.0:1, borderline) to #54483F, so that secondary text keeps AAA contrast on both backgrounds.
- No pure black or pure white backgrounds, to avoid the glare that tires older eyes.

### D3. Brand mark and generated assets

- **Mark:** `src/assets/brand/mark.svg` is hand-authored in a 64 × 64 `viewBox` with simple paths and circles only, so ImageMagick's built-in SVG renderer draws it without extra delegates. It shows a `espresso` roof line, an `icaco` fruit with a `harina` highlight and a `hoja` leaf, and has `<title>Casa Icaco</title>`.
- **Asset tool:** `src/tools/brand/assets.ts`, a Node CLI run as `pnpm brand:assets`. Pure builder functions return the exact `magick` argument arrays (unit-tested), and a thin runner executes them with `execFile`. Outputs, committed in `public/`:

| File | How it is made |
|---|---|
| `favicon.svg` | Byte copy of the mark |
| `favicon-32.png` | `magick -background none -density 512 mark.svg -resize 32x32 -strip` |
| `apple-touch-icon.png` | 180 × 180, mark at 140 px centered on `harina` |
| `og-default.png` | 1200 × 630, mark at 360 px centered on `harina`, `-strip -quality 90`, at most 150 KB |

- **Raster check:** a non-blank image has a pixel standard deviation above 0.01, measured with `magick identify -format '%[fx:standard_deviation]'`.
- **Header logo:** the mark plus the brand name as live text in the display typeface. It is not an image of text, so it stays sharp at any zoom and costs no extra bytes.
- *Alternative:* render the wordmark text into the share image. Rejected (KISS): that needs a font file path inside ImageMagick, and `og:title` already carries the name.

### D4. Typefaces through pinned Fontsource packages

- **Packages:** `@fontsource-variable/fraunces` and `@fontsource-variable/atkinson-hyperlegible-next` (both OFL-1.1 mirrors of Google Fonts), imported once in `BaseLayout.astro`.
- **Output:** Vite fingerprints the `woff2` files under `/recipe-cards/_astro/`. The Fontsource CSS already uses `font-display: swap` and `unicode-range` subsets, so browsers download only the Latin subset.
- **Variables:** `--font-display: 'Fraunces Variable', Georgia, serif` and `--font-body: 'Atkinson Hyperlegible Next Variable', system-ui, sans-serif`, defined in the layout until the design system takes ownership of all tokens.
- *Alternative:* Astro's Fonts API with the Google provider. Rejected: it downloads fonts at build time over the network, while npm packages are pinned by the lockfile and work offline (reproducible builds).

### D5. Metadata component

`src/components/brand/SeoHead.astro` receives `title?`, `description?`, `image?` and `canonicalPath`. It renders:

- `<title>`, `<meta name="description">`;
- `og:title`, `og:description`, `og:image` (absolute URL), `og:type`, `og:site_name`, `og:locale = es_CO`, `twitter:card = summary_large_image`;
- `<link rel="canonical">`, the three icon links;
- `<meta name="color-scheme" content="light">` and `<meta name="theme-color" content="#FAF6EF">`.

Absolute URLs are built by a pure `absoluteUrl(site, base, path)` (unit-tested).

### D6. Voice checker

`src/lib/copy/voice.ts` exports `findVoiceViolations(text): VoiceViolation[]`, a pure function with four rules:

| Rule | How it works |
|---|---|
| `informal-address` | Whole-word, case-insensitive deny-list from the spec |
| `lexicon` | Deny patterns with suggestions, from `src/lib/copy/lexicon.ts` |
| `trope` | Deny-list of generic error and hype phrases |
| `sentence-length` | Sentences split on `.`, `?`, `!` and `;`; more than 25 words is a violation |

- **Lexicon format:** each entry is `{ pattern: RegExp, suggestion: string, note?: string }`. Matching is case-insensitive but accent-sensitive, because accents can be significant: `frijol` is flagged while its replacement `fríjol` is not. When a deny term is often written without its accent, the pattern lists both spellings (for example `chícharo|chicharo`).
- **Ambiguity:** `plátano` uses a negative lookahead for `verde`, `maduro` and `hartón`.
- **Test helper:** `tests/helpers/copy.ts` provides `collectCopyEntries(copy)`, which flattens the copy object into `[key, text]` pairs. The repository test asserts that every entry has no violation (DRY: `add-yaml-recipes` reuses the same checker on recipe text).

Some voice rules cannot be machine-checked: warmth, patience, explaining the healthy reason briefly. Those belong to the skill (D7), not to a fragile heuristic (KISS).

### D7. `write-casa-icaco-copy` skill

`.agents/skills/write-casa-icaco-copy/SKILL.md` follows the agentskills.io guidance: imperative description, under 200 lines, defaults rather than menus, a gotchas section, and progressive disclosure.

- **Description:** "Use this skill when writing or editing any Spanish user-facing text for Casa Icaco — UI labels, messages, notes or recipe steps — even if the request only says 'copy', 'texto' or 'wording'."
- **Body:**
  - voice principles: grandmother teaching healthy cooking; `usted`; warm and concrete; one idea per sentence; at most 25 words; explain the healthy reason in one clause;
  - where copy lives;
  - the check command;
  - examples in fenced code blocks;
  - gotchas: `bocadillo` means guava paste in Colombia; `pimentón` means bell pepper in Colombia; `plátano` means plantain; avoid `mija` and diminutive overload because they are too familiar for the formal register; never use `¡Ups!`.
- **Reference file:** `references/examples.md` holds longer good and bad pairs, loaded only when rewriting a full page of copy.

### D8. Design review chart

`.unslop-anything/chart.md` follows the `unslop-anything` chart format:

- **Stack:** Astro 7, TypeScript.
- **Platforms:** web on phones, tablets and desktop.
- **Top tasks:**
  1. Find a healthy recipe with filters (home).
  2. Read a recipe and its ingredients (recipe page).
  3. Cook step by step (cooking mode).
- **Users:** older Colombian home cooks, phone on the kitchen counter, busy hands, reduced vision.
- **Brand:** color `icaco` #7D3350 reserved for the primary action and brand; type Fraunces and Atkinson Hyperlegible Next; style `editorial`.
- **Accepted:** web fonts for the editorial style (approved by the user, who asked for Google Fonts).

## Risks / Trade-offs

- **[The brand may be registered by a third party in Colombia]** → Outside the codebase. The name lives in a single copy key, so a rename is a one-line change plus regenerated assets.
- **[The voice deny-list misses informal forms or flags false positives]** → The list stays small and unambiguous; per-rule unit tests document the intended matches. New cases are added when found (iterative refinement, as agentskills.io recommends).
- **[ImageMagick's internal SVG renderer draws the mark differently than browsers]** → The mark uses only basic shapes, and tests assert dimensions and non-blank output.
- **[Variable fonts add weight]** → Latin subset only, swap strategy, and the design system limits weights in use.
