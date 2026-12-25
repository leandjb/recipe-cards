# ui-components Specification

## Purpose
Defines the shared building blocks of every Casa Icaco page: buttons, chips, checkboxes, notes, difficulty rating, cooking method labels, the lower third and icons. Each block has a behavior and accessibility contract suited to older home cooks using touch screens.

## Requirements

### Requirement: Buttons always show text

The button component SHALL render a visible text label in every variant. It MUST render a link when given a destination and a native button otherwise. The `primary` variant MUST be at least 56 CSS pixels tall and use the `accent` color; the `secondary` variant MUST be at least 48 CSS pixels tall and MUST NOT use the `accent` color.

#### Scenario: Primary button as link

- **WHEN** a primary button is rendered with a destination
- **THEN** the output is an `a` element with visible text, at least 56 CSS pixels tall, with `accent` background and `on-accent` text

#### Scenario: Secondary button as action

- **WHEN** a secondary button is rendered without a destination
- **THEN** the output is a `button` element with `type="button"` and visible text

### Requirement: One primary action per page

Every page except the style guide SHALL render at most one primary button.

#### Scenario: Page with two primary buttons

- **WHEN** the end-to-end primary-action check runs on a page that shows two primary buttons
- **THEN** the check fails and reports both buttons

### Requirement: Touch targets

Every interactive element rendered by the components SHALL have a hit area of at least 48 × 48 CSS pixels. For a checkbox, the hit area is its associated label. Links inside running text are exempt.

#### Scenario: Touch target audit

- **WHEN** the end-to-end touch-target check runs on the style guide page at 390 × 844 CSS pixels
- **THEN** every interactive element measures at least 48 × 48 CSS pixels

### Requirement: Checkbox chips for multi-select filters

The chip component SHALL wrap a native checkbox with a visible label. It MUST show the checked state with a check icon and an inverted fill, not with color alone, and MUST toggle with a pointer click and with the Space key.

#### Scenario: Toggle by keyboard

- **WHEN** a chip has keyboard focus and the user presses Space
- **THEN** its checkbox becomes checked and the check icon becomes visible

### Requirement: Large checklist checkbox

The checklist checkbox component SHALL render a native checkbox whose visible box is at least 32 CSS pixels wide. Its whole label row MUST be clickable and at least 48 CSS pixels tall.

#### Scenario: Tap on the label text

- **WHEN** the user taps the label text of an unchecked checklist item
- **THEN** the checkbox becomes checked

### Requirement: Typed notes

The note component SHALL render one of five types with its own icon, Spanish label and colors:

| Type | Label |
|---|---|
| `important` | `Importante` |
| `grandma-secret` | `Secreto de la abuela` |
| `substitution` | `Puede cambiarlo` |
| `food-safety` | `Cocina segura` |
| `storage` | `Para guardar` |

It MUST expose `role="note"`, and the label text MUST identify the type without relying on color.

#### Scenario: Grandma secret note

- **WHEN** a note of type `grandma-secret` is rendered with content
- **THEN** the output has `role="note"`, shows the label `Secreto de la abuela`, a decorative icon and the content, with the `grandma-secret` background and border tokens

#### Scenario: Unknown note type

- **WHEN** a note is rendered with a type outside the catalog
- **THEN** rendering fails at build time with an error naming the type

### Requirement: Difficulty rating

The difficulty component SHALL show five star icons, filling as many as the level from 1 (very easy) to 5 (very hard). It MUST show the level word next to the stars and MUST expose the accessible text `Dificultad: <level> de 5, <word>`. Level words: 1 `Muy fácil`, 2 `Fácil`, 3 `Media`, 4 `Difícil`, 5 `Muy difícil`.

#### Scenario: Level two

- **WHEN** the difficulty component renders level 2
- **THEN** two stars are filled, the word `Fácil` is visible and the accessible text is `Dificultad: 2 de 5, fácil`

#### Scenario: Out-of-range level

- **WHEN** the component receives level 0 or 6
- **THEN** rendering fails at build time

### Requirement: Cooking method label

The cooking method component SHALL render the method's decorative icon and its Spanish label for each of the twelve catalog methods.

#### Scenario: Every method renders

- **WHEN** the component renders each catalog method
- **THEN** each output contains a decorative icon and the method's Spanish label, as follows:

| Method | Label |
|---|---|
| `no-cook` | `Sin cocción` |
| `boiled` | `Hervido` |
| `steamed` | `Al vapor` |
| `sauteed` | `Salteado` |
| `griddled` | `A la plancha` |
| `fried` | `Frito` |
| `oven-baked` | `Al horno` |
| `air-fried` | `En freidora de aire` |
| `grilled` | `A la parrilla` |
| `stewed` | `Guisado` |
| `pressure-cooked` | `En olla a presión` |
| `microwaved` | `En microondas` |

### Requirement: Lower third caption bar

The lower third component SHALL render a caption bar with a vertical `accent` band, a text label area and an actions area. Label text MUST keep at least 7:1 contrast on the bar background.

#### Scenario: Caption with action

- **WHEN** the lower third renders the label `Paso 3 de 7` and one action button
- **THEN** the bar shows the accent band, the label and the button in the actions area

### Requirement: Icon set

Icons SHALL be custom SVG outlines on a 24 × 24 grid that draw with the current text color. An icon without a label MUST be hidden from assistive technology. An icon with a label MUST expose that label as its accessible name.

#### Scenario: Decorative icon

- **WHEN** an icon is rendered without a label
- **THEN** it has `aria-hidden="true"`

#### Scenario: Icon file conformance

- **WHEN** the icon conformance test reads every icon file
- **THEN** each has `viewBox="0 0 24 24"`, draws with `currentColor` and contains no hard-coded color and no script

### Requirement: No emoji as icons

Files under `src/` SHALL NOT contain emoji pictographs.

#### Scenario: Emoji in copy

- **WHEN** a copy entry contains an emoji pictograph
- **THEN** the emoji convention check fails and reports the file and line
