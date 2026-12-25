# design-tokens Specification

## Purpose
Provides the single, tested source of visual decisions for Casa Icaco: color roles, note colors, typography, spacing, sizing, focus and motion. Every page and component uses these tokens, and each one carries an accessibility guarantee suited to older readers.

## Requirements

### Requirement: Single token source exposed as CSS variables

Design tokens SHALL be defined once and exposed to every page as CSS custom properties on the root element. Components and styles MUST read colors and font sizes only through these properties.

#### Scenario: Tokens available on every page

- **WHEN** any page of the built site is rendered
- **THEN** the root element defines the custom properties for every color role, font size, space, radius and size token

### Requirement: Color roles with AAA text contrast

The tokens SHALL define the color roles `page`, `surface`, `text`, `text-muted`, `accent`, `on-accent`, `border`, `focus` and `rating`. In the base tokens and in every theme, text roles (`text`, `text-muted`, `accent`) MUST reach at least 7:1 on `page` and `surface`, and `on-accent` MUST reach at least 7:1 on `accent`.

#### Scenario: Text contrast verified

- **WHEN** the token contrast test computes every text role pairing
- **THEN** every ratio is at least 7:1

#### Scenario: Text contrast verified for every theme

- **WHEN** the token contrast test computes every text role pairing of each theme
- **THEN** every ratio is at least 7:1
- **AND** a failure names the theme and the pairing

### Requirement: Non-text contrast

The `border`, `focus` and `rating` roles SHALL each reach at least 3:1 against `page` and `surface`, in the base tokens and in every theme.

#### Scenario: Control boundaries visible

- **WHEN** the token contrast test computes the non-text pairings
- **THEN** every ratio is at least 3:1

#### Scenario: Control boundaries visible in every theme

- **WHEN** the token contrast test computes the non-text pairings of each theme
- **THEN** every ratio is at least 3:1

### Requirement: Note color variants

The tokens SHALL define a background and a border color for each note type: `important`, `grandma-secret`, `substitution`, `food-safety`, `storage`. In the base tokens and in every theme, the `text` role MUST reach at least 7:1 on every note background, each note border MUST reach at least 3:1 on its background and on `page`, and no two note types MAY share a border color.

#### Scenario: Every note type covered

- **WHEN** the token test enumerates the note types of the domain catalog
- **THEN** each one has a background and border token meeting the contrast rules
- **AND** all border colors are distinct

#### Scenario: Every note type covered in every theme

- **WHEN** the token test enumerates the note types for each theme
- **THEN** each one has a background and border meeting the contrast rules with that theme's `text` and `page`
- **AND** all border colors within the theme are distinct

### Requirement: Type scale with a large minimum

The base font size SHALL be 20 CSS pixels at default browser settings, and no text token MAY be smaller than 18 CSS pixels. Font sizes MUST be expressed in `rem` so that browser text-size settings scale them. Body line height MUST be at least 1.5.

#### Scenario: Smallest text size

- **WHEN** the token test reads every font-size token
- **THEN** the smallest equals at least 1.125rem and the base equals 1.25rem

### Requirement: Touch target sizes

The tokens SHALL define a minimum interactive target of 48 × 48 CSS pixels and a primary-control height of at least 56 CSS pixels.

#### Scenario: Size tokens

- **WHEN** the token test reads the size tokens
- **THEN** the touch minimum equals 3rem and the primary control height equals 3.5rem

### Requirement: Visible focus indicator

Every focusable element SHALL show, when focused by keyboard, an outline at least 3 CSS pixels wide in the `focus` color with a positive offset.

#### Scenario: Keyboard focus

- **WHEN** a button on the style guide page receives keyboard focus
- **THEN** its computed outline width is at least 3px and its outline color equals the `focus` token

### Requirement: Reduced motion

Transitions and animations SHALL be disabled when the user prefers reduced motion.

#### Scenario: Reduced motion preference

- **WHEN** a page renders with `prefers-reduced-motion: reduce` emulated
- **THEN** computed transition and animation durations of components are 0 seconds

### Requirement: No raw visual values outside the token source

Files under `src/` SHALL NOT contain hexadecimal, `rgb()` or `hsl()` color literals, or `font-size` values that are not token references. Exempt: the token source, the brand palette source and SVG assets.

#### Scenario: Raw color in a component

- **WHEN** a component declares `color: #333`
- **THEN** the raw-values convention check fails and reports the file and line

### Requirement: Accent color reserved

The `accent` color SHALL be used only by the primary button, the lower third and the brand name in the header, so that no other element competes with the primary action.

#### Scenario: Accent in an unrelated component

- **WHEN** a component other than the allowed three references the `accent` color token
- **THEN** the accent convention check fails and names the file

### Requirement: Compact-height layout breakpoint

The tokens SHALL define a compact-height media condition matching viewports at most 500 CSS pixels tall in landscape orientation, for layouts that must adapt to phones held sideways.

#### Scenario: Phone in landscape

- **WHEN** the viewport is 844 × 390 CSS pixels
- **THEN** the compact-height condition matches
- **AND** at 390 × 844 it does not match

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
