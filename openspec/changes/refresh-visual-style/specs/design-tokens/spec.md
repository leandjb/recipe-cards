# Spec Delta

## ADDED Requirements

### Requirement: Decorative rule color

The tokens SHALL define a `rule` color role for decorative hairline separators, in the base tokens and in every theme. It MUST reach at least 1.4:1 against `page` and `surface`, so that it stays visible, and MUST have a lower contrast against `page` than the `border` role. The `rule` role MUST NOT be used for text or for the boundary of an interactive control.

#### Scenario: Rule visible but quieter than borders

- **WHEN** the token test computes the `rule` contrast for the base tokens and every theme
- **THEN** each ratio against `page` and `surface` is at least 1.4:1
- **AND** each ratio against `page` is lower than the `border` ratio against `page`

### Requirement: Hairline width

The tokens SHALL define a rule width of 1 CSS pixel, which is used for every decorative separator.

#### Scenario: Rule width token

- **WHEN** the token test reads the size tokens
- **THEN** the rule width equals `1px`

### Requirement: Radius scale

The tokens SHALL define three radii: `control` for buttons, checkboxes, notes and panels, `media` for photos, and `pill` for chips and badges. All three values MUST be different, and `media` MUST be larger than `control`.

#### Scenario: Distinct radii

- **WHEN** the token test reads the radius tokens
- **THEN** `control` is `0.5rem`, `media` is `0.75rem` and `pill` is `999rem`

### Requirement: Flat depth

Styles under `src/` SHALL NOT declare a `box-shadow` or a `text-shadow` other than `none`, and SHALL NOT scale an element on hover or focus. Depth comes from space, rules and color fields.

#### Scenario: Shadow in a component

- **WHEN** a component declares `box-shadow: 0 2px 4px var(--color-text)`
- **THEN** the flat-depth convention check fails and reports the file and line

#### Scenario: Hover zoom in a component

- **WHEN** a component declares `transform: scale(1.05)` inside a `:hover` rule
- **THEN** the flat-depth convention check fails and reports the file and line
