# Spec Delta

## Purpose

Defines how Casa Icaco looks and introduces itself on every page: name, slogan, mark, icons, share image, palette primitives, typefaces, light theme and default metadata, so that every later feature presents one consistent and accessible brand.

## ADDED Requirements

### Requirement: Brand name and slogan in the header

Every page SHALL show a header with the brand name `Casa Icaco` and the slogan `Recetas saludables con la sazón de las abuelas`. Both strings MUST come from the Spanish copy module.

#### Scenario: Header on the home page

- **WHEN** a visitor opens the home page
- **THEN** the header shows `Casa Icaco` and `Recetas saludables con la sazón de las abuelas`

### Requirement: Header logo links home

The header logo SHALL be a link to the home page whose accessible name is `Casa Icaco, inicio`. The brand mark inside it MUST be decorative and hidden from assistive technology.

#### Scenario: Screen reader reads the logo

- **WHEN** the accessibility tree of any page is inspected
- **THEN** the logo link has the accessible name `Casa Icaco, inicio`
- **AND** the mark image is not exposed as a separate element

### Requirement: Brand mark

The project SHALL provide a square vector brand mark depicting an icaco fruit with a leaf under a house roof. It MUST use only brand palette primitive colors and MUST include a `title` element.

#### Scenario: Mark conformance

- **WHEN** the brand mark file is parsed
- **THEN** it is well-formed SVG with a square `viewBox`, a `title` element and fill or stroke colors limited to the brand palette primitives

### Requirement: Site icons

Every page SHALL reference an SVG favicon derived from the brand mark, a 32 × 32 PNG favicon and a 180 × 180 PNG touch icon.

#### Scenario: Icons referenced and valid

- **WHEN** the build-output check reads any page
- **THEN** the page links the three icons
- **AND** each PNG has the stated dimensions and is not blank

### Requirement: Default share image

Pages without their own share image SHALL declare a default Open Graph image of 1200 × 630 pixels and at most 150 KB that shows the brand mark on the `harina` background.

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

### Requirement: Single light theme

The site SHALL render one light theme and declare `color-scheme: light`. The page background MUST stay `harina` when the operating system prefers a dark color scheme.

#### Scenario: Dark preference ignored

- **WHEN** the home page renders with `prefers-color-scheme: dark` emulated
- **THEN** the computed page background color is #FAF6EF
