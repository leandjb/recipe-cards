# style-guide Specification

## Purpose
Provides a living page that renders every design token and component variant of Casa Icaco from the real code. Automated checks can then audit the whole design system in one place, with no human visual review.

## Requirements

### Requirement: Style guide page

The site SHALL serve a style guide page at `/recipe-cards/guia-de-estilo/` rendered from the real tokens and components. It MUST NOT be linked from the site navigation and MUST declare `noindex`.

#### Scenario: Open the style guide

- **WHEN** a browser requests `/recipe-cards/guia-de-estilo/`
- **THEN** the response status is 200 and the page has `<meta name="robots" content="noindex">`

### Requirement: Complete token showcase

The style guide SHALL show every color role and note color with its value and its computed contrast ratio against its intended background, every font-size token with a sample, and every space token. It MUST show the same color swatches for every theme, each in a section named after the theme and drawn with that theme's colors.

#### Scenario: Token coverage

- **WHEN** the style guide integration test compares the rendered swatches with the token source
- **THEN** every color, font-size and space token appears exactly once outside the theme sections

#### Scenario: Theme coverage

- **WHEN** the style guide integration test compares the theme sections with the theme source
- **THEN** each theme has one section with one swatch per color role and note color

### Requirement: Complete component showcase

The style guide SHALL render every variant of every shared component:

- both button variants, enabled and disabled;
- an unchecked and a checked chip;
- an unchecked and a checked checklist item;
- all five note types;
- difficulty levels 1 to 5;
- all twelve cooking methods;
- the lower third with one action;
- every icon.

#### Scenario: Component coverage

- **WHEN** the style guide integration test counts rendered variants
- **THEN** it finds five note types, five difficulty levels, twelve cooking methods and one entry per icon file

### Requirement: Automated audits on the style guide

The style guide SHALL pass, at 390 × 844 and 1280 × 800 CSS pixels:

- the accessibility audit with zero WCAG 2.2 A and AA violations;
- the touch-target check;
- the no-horizontal-overflow check;
- the keyboard focus-indicator check.

#### Scenario: Audits pass

- **WHEN** the style guide end-to-end test runs at both viewports
- **THEN** all four audits pass
