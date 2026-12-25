# Spec Delta

## ADDED Requirements

### Requirement: Editorial recipe cards

Recipe cards SHALL have no border box, no background box and no shadow. The photo MUST have the `media` radius and a 4:3 aspect ratio. The title MUST use the display typeface, and the time and flavors line MUST use the `text-muted` role. On hover or keyboard focus, the title underline MUST become thicker.

#### Scenario: Card styles

- **WHEN** the home page renders at 390 × 844 CSS pixels
- **THEN** each card has a computed border width of 0, a transparent background and no box shadow
- **AND** each card photo has a computed border radius of 12px

#### Scenario: Card focus

- **WHEN** a keyboard user focuses a card link
- **THEN** the focus ring is visible and the title underline thickness is at least 2px

### Requirement: Ruled filter groups

Catalog filter groups SHALL be separated by a hairline rule in the `rule` color instead of a 2 px border. The filter panel MUST NOT be drawn as a box.

#### Scenario: Filter separators

- **WHEN** the home page renders with JavaScript at 1440 × 900 CSS pixels
- **THEN** every filter group except the last has a 1px bottom border in the `rule` color
- **AND** the filter panel has no border and no background other than `page`

### Requirement: Introduction color band

The home introduction SHALL sit on a `surface` color band that spans the full viewport width, while its text stays aligned with the page content column.

#### Scenario: Full-width band

- **WHEN** the home page renders at 1440 × 900 CSS pixels
- **THEN** the introduction background is the `surface` color and spans from the left to the right edge of the viewport
- **AND** the left edge of the `h1` lines up with the left edge of the catalog heading within 1 CSS pixel
