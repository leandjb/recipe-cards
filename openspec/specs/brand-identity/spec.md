# brand-identity Specification

## Purpose
Defines how Casa Icaco looks and introduces itself on every page: name, slogan, mark, icons, share image, palette primitives, typefaces, light theme and default metadata, so that every later feature presents one consistent and accessible brand.

## Requirements

### Requirement: Header logo links home

The header SHALL show the logo lockup as a link to the home page whose accessible name is `Casa Icaco, inicio`. The lockup inside the link MUST be decorative and hidden from assistive technology, so the link name is the only text read. The name `Casa Icaco` MUST still come from the Spanish copy module for the link name.

#### Scenario: Screen reader reads the logo

- **WHEN** the accessibility tree of any page is inspected
- **THEN** the logo link has the accessible name `Casa Icaco, inicio`
- **AND** the lockup image is not exposed as a separate element

#### Scenario: Header shows the lockup

- **WHEN** a visitor opens any page
- **THEN** the header contains the inline logo lockup with the mark and the name
- **AND** the link has a touch target of at least 48 × 48 CSS pixels

### Requirement: Brand mark

The project SHALL provide a square, minimal vector brand mark depicting an icaco fruit with a leaf under a house roof, drawn with at most three flat shapes: a roof stroke, a fruit and a leaf. It MUST use only brand palette primitive colors, MUST NOT use gradients, filters or shadows, and MUST include a `title` element.

#### Scenario: Mark conformance

- **WHEN** the brand mark file is parsed
- **THEN** it is well-formed SVG with a square `viewBox`, a `title` element and at most three drawn shapes
- **AND** fill or stroke colors are limited to the brand palette primitives

### Requirement: Site icons

Every page SHALL reference an SVG favicon derived from the brand mark, a 32 × 32 PNG favicon and a 180 × 180 PNG touch icon.

#### Scenario: Icons referenced and valid

- **WHEN** the build-output check reads any page
- **THEN** the page links the three icons
- **AND** each PNG has the stated dimensions and is not blank

### Requirement: Default share image

Pages without their own share image SHALL declare a default Open Graph image of 1200 × 630 pixels and at most 150 KB that shows the logo lockup on the `harina` background.

#### Scenario: Home page shared in a messaging app

- **WHEN** the home page metadata is read
- **THEN** `og:image` points to the default share image
- **AND** `og:site_name` is `Casa Icaco` and `og:locale` is `es_CO`

### Requirement: Page titles and description

Every page title SHALL follow the pattern `<page title> · Casa Icaco`. The home page title MUST be `Casa Icaco · Recetas saludables con la sazón de las abuelas`. Pages without their own description MUST use the slogan as meta description.

#### Scenario: Home page title

- **WHEN** the home page is loaded
- **THEN** the document title is `Casa Icaco · Recetas saludables con la sazón de las abuelas`

### Requirement: Palette primitives with accessible pairings

The brand SHALL define exactly six palette primitives: `icaco` #7D3350, `harina` #FAF6EF, `lino` #F1E9DC, `espresso` #2B231D, `nuez` #54483F and `hoja` #4E6535. `espresso`, `nuez` and `icaco` text on `harina`, and white text on `icaco`, MUST each reach a contrast ratio of at least 7:1.

#### Scenario: Contrast verification

- **WHEN** the palette contrast test computes the WCAG ratio of each required pairing
- **THEN** every ratio is at least 7:1

#### Scenario: Primitive drift

- **WHEN** `nuez` is changed to a value whose contrast on `harina` is below 7:1
- **THEN** the palette contrast test fails and names the pairing

### Requirement: Typefaces served from the site origin

Display text SHALL use Fraunces and body text SHALL use Atkinson Hyperlegible Next, both licensed under the SIL Open Font License. Font files MUST be served from the site's own origin, MUST declare a swap display strategy, and MUST have serif and sans-serif fallbacks.

#### Scenario: No third-party font requests

- **WHEN** the build-output check scans HTML and CSS in `dist/`
- **THEN** it finds `@font-face` rules for both families with same-origin URLs
- **AND** it finds no reference to `fonts.googleapis.com` or `fonts.gstatic.com`

### Requirement: Light themes only

The site SHALL render only light themes and declare `color-scheme: light` on every page. Pages without a theme MUST use the brand colors. The page background MUST NOT change when the operating system prefers a dark color scheme.

#### Scenario: Dark preference ignored

- **WHEN** the home page renders with `prefers-color-scheme: dark` emulated
- **THEN** the computed page background color is #FAF6EF

#### Scenario: Dark preference ignored in cooking mode

- **WHEN** a cooking page renders with `prefers-color-scheme: dark` emulated
- **THEN** the computed page background color is #FDF6E3

### Requirement: Brand lockup proportions

The site bar SHALL show the brand mark and the brand name side by side as one lockup inside the home link. The rendered mark height MUST be within 2 CSS pixels of the name's line height, and the vertical centers of the mark and the name MUST be within 2 CSS pixels of each other.

#### Scenario: Lockup on a phone

- **WHEN** the home page renders at 390 × 844 CSS pixels
- **THEN** the mark height and the name line height differ by at most 2 CSS pixels
- **AND** their vertical centers differ by at most 2 CSS pixels

#### Scenario: Lockup on a desktop

- **WHEN** the home page renders at 1440 × 900 CSS pixels
- **THEN** the same two measurements are each at most 2 CSS pixels

### Requirement: Brand name in the header and slogan on the home page

Every page with a site bar SHALL show the brand name `Casa Icaco` in it. The home page SHALL show the slogan `Recetas saludables con la sazón de las abuelas` as its main heading, and the site bar MUST NOT repeat the slogan. Both strings MUST come from the Spanish copy module.

#### Scenario: Header on the home page

- **WHEN** a visitor opens the home page
- **THEN** the site bar shows `Casa Icaco`
- **AND** the `h1` of the page reads `Recetas saludables con la sazón de las abuelas`

#### Scenario: Header on a recipe page

- **WHEN** a visitor opens a recipe page
- **THEN** the site bar shows `Casa Icaco` and does not contain the slogan

### Requirement: Logo lockup

The project SHALL provide a horizontal logo lockup as an SVG file that combines the brand mark and the name `Casa Icaco` set in Passion One at weight 900. The name MUST be drawn as outline paths, not as a `text` element, so the file needs no font. The lockup MUST use only brand palette primitive colors, MUST include a `title` element reading `Casa Icaco`, and MUST be saved at `src/assets/brand/logo.svg` and copied to `public/logo.svg`. Passion One MUST be used only to build the lockup and MUST NOT be requested by any page, from the site origin or a third party.

#### Scenario: Lockup conformance

- **WHEN** the logo file is parsed
- **THEN** it is well-formed SVG with a `viewBox` wider than tall, a `title` element reading `Casa Icaco` and no `text` element
- **AND** fill or stroke colors are limited to the brand palette primitives

#### Scenario: Lockup is reproducible

- **WHEN** `pnpm brand:assets` runs on a clean checkout
- **THEN** the generated `src/assets/brand/logo.svg` and `public/logo.svg` are byte-identical to the committed files

#### Scenario: No Passion One request

- **WHEN** the build-output check scans HTML and CSS in `dist/`
- **THEN** it finds no `@font-face` rule for Passion One and no reference to `fonts.googleapis.com` or `fonts.gstatic.com`
