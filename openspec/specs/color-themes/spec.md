# color-themes Specification

## Purpose
Lets a page render with a named color theme that replaces the color roles of the design tokens, so that a task-focused screen such as cooking mode can have its own look while it keeps every accessibility guarantee of the base tokens.

## Requirements

### Requirement: Theme contract

A theme SHALL define a value for every color role and for the background and border of every note type, and nothing else. Spacing, typography, sizes, radii and motion MUST stay those of the base tokens.

#### Scenario: Complete theme

- **WHEN** the theme test compares the keys of a theme with the color keys of the base tokens
- **THEN** both key sets are equal

#### Scenario: Incomplete theme

- **WHEN** a theme omits the `rating` role
- **THEN** the theme test fails and names the missing key

### Requirement: Theme selection by page

A page SHALL select at most one theme. A page that selects no theme MUST render the base brand colors. A page that selects a theme MUST expose every color role of that theme through the same custom property names as the base tokens, so that components need no theme-specific styles.

#### Scenario: Page without a theme

- **WHEN** the home page is rendered
- **THEN** the computed `--color-page` on the root element is #FAF6EF

#### Scenario: Page with a theme

- **WHEN** a cooking page is rendered
- **THEN** the computed `--color-page` on the root element is #FDF6E3

### Requirement: Solarized Light theme

The tokens SHALL provide a theme named `solarized-light`. Its `page`, `surface` and `text` roles MUST be the Solarized Light colors `base3` #FDF6E3, `base2` #EEE8D5 and `base02` #073642. Every other role and note color MUST be a Solarized color, or a darker shade of the same Solarized hue when the original fails a contrast rule.

#### Scenario: Base colors

- **WHEN** the theme test reads the `solarized-light` theme
- **THEN** `page` is #FDF6E3, `surface` is #EEE8D5 and `text` is #073642

#### Scenario: Accent adapted for contrast

- **WHEN** the theme test computes the contrast of the `solarized-light` `accent` on `page` and on `surface`
- **THEN** each ratio is at least 7:1

### Requirement: Themes stay light

Every theme SHALL be a light theme. Its `page` color MUST have a relative luminance of at least 0.8, and pages MUST keep `color-scheme: light` under every theme.

#### Scenario: Luminance check

- **WHEN** the theme test computes the relative luminance of every theme `page` color
- **THEN** each value is at least 0.8
