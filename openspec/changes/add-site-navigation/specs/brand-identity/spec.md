# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Brand name and slogan in the header`
- TO: `### Requirement: Brand name in the header and slogan on the home page`

## MODIFIED Requirements

### Requirement: Brand name in the header and slogan on the home page

Every page with a site bar SHALL show the brand name `Casa Icaco` in it. The home page SHALL show the slogan `Recetas saludables con la sazón de las abuelas` as its main heading, and the site bar MUST NOT repeat the slogan. Both strings MUST come from the Spanish copy module.

#### Scenario: Header on the home page

- **WHEN** a visitor opens the home page
- **THEN** the site bar shows `Casa Icaco`
- **AND** the `h1` of the page reads `Recetas saludables con la sazón de las abuelas`

#### Scenario: Header on a recipe page

- **WHEN** a visitor opens a recipe page
- **THEN** the site bar shows `Casa Icaco` and does not contain the slogan

## ADDED Requirements

### Requirement: Brand lockup proportions

The site bar SHALL show the brand mark and the brand name side by side as one lockup inside the home link. The rendered mark height MUST be within 2 CSS pixels of the name's line height, and the vertical centers of the mark and the name MUST be within 2 CSS pixels of each other.

#### Scenario: Lockup on a phone

- **WHEN** the home page renders at 390 × 844 CSS pixels
- **THEN** the mark height and the name line height differ by at most 2 CSS pixels
- **AND** their vertical centers differ by at most 2 CSS pixels

#### Scenario: Lockup on a desktop

- **WHEN** the home page renders at 1440 × 900 CSS pixels
- **THEN** the same two measurements are each at most 2 CSS pixels
