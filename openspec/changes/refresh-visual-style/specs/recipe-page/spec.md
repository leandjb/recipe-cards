# Spec Delta

## ADDED Requirements

### Requirement: Editorial recipe layout

The recipe hero photo SHALL have the `media` radius. The main sections of the recipe page (ingredients, steps, notes and source attribution) MUST be separated by a hairline rule in the `rule` color, with no border box around any section.

#### Scenario: Hero photo corners

- **WHEN** a recipe page renders at 390 × 844 CSS pixels
- **THEN** the hero photo has a computed border radius of 12px

#### Scenario: Section separators

- **WHEN** a recipe page with general notes renders
- **THEN** each main section after the first has a 1px top border in the `rule` color
- **AND** no main section has a border on its other sides
