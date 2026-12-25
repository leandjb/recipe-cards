# Spec Delta

## ADDED Requirements

### Requirement: Site bar separation

The site bar SHALL use the `page` background and SHALL be separated from the content by a 1 CSS pixel bottom rule in the `rule` color, with no shadow.

#### Scenario: Bar edge

- **WHEN** any page with a site bar renders
- **THEN** the bar has a 1px bottom border in the `rule` color and no box shadow

### Requirement: Footer band

The footer SHALL be a `surface` color band spanning the full viewport width. It MUST show the brand name `Casa Icaco` in the display typeface and the `text` color, followed by the source credit link.

#### Scenario: Footer content

- **WHEN** any page with a footer renders at 1440 × 900 CSS pixels
- **THEN** the footer background is the `surface` color and spans the full viewport width
- **AND** it shows `Casa Icaco` before the credit `Fuente: MedlinePlus, Biblioteca Nacional de Medicina`

#### Scenario: Footer stays inside safe areas

- **WHEN** a 44 CSS pixel bottom safe-area inset is emulated at 390 × 844
- **THEN** the footer link does not overlap the inset band
