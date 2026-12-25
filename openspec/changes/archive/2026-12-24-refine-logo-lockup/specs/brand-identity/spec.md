# Spec Delta

## MODIFIED Requirements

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

### Requirement: Default share image

Pages without their own share image SHALL declare a default Open Graph image of 1200 × 630 pixels and at most 150 KB that shows the logo lockup on the `harina` background.

#### Scenario: Home page shared in a messaging app

- **WHEN** the home page metadata is read
- **THEN** `og:image` points to the default share image
- **AND** `og:site_name` is `Casa Icaco` and `og:locale` is `es_CO`

## ADDED Requirements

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
