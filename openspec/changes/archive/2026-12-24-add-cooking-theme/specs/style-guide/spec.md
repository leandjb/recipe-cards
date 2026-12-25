# Spec Delta

## MODIFIED Requirements

### Requirement: Complete token showcase

The style guide SHALL show every color role and note color with its value and its computed contrast ratio against its intended background, every font-size token with a sample, and every space token. It MUST show the same color swatches for every theme, each in a section named after the theme and drawn with that theme's colors.

#### Scenario: Token coverage

- **WHEN** the style guide integration test compares the rendered swatches with the token source
- **THEN** every color, font-size and space token appears exactly once outside the theme sections

#### Scenario: Theme coverage

- **WHEN** the style guide integration test compares the theme sections with the theme source
- **THEN** each theme has one section with one swatch per color role and note color
