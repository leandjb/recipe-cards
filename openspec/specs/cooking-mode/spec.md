# cooking-mode Specification

## Purpose
Guides an older home cook through a recipe one step at a time: large adjustable text, the ingredients of each step at hand, a screen that stays awake and controls that stay reachable on any device and orientation.

## Requirements

### Requirement: Entry point on the recipe page

Every recipe page SHALL show the primary button `Empezar a cocinar`, linking to `/recipe-cards/recetas/<slug>/cocinar/`. It MUST remain the page's only primary action.

#### Scenario: Start cooking

- **WHEN** the user activates `Empezar a cocinar` on a recipe page
- **THEN** the cooking page of that recipe opens at step 1

### Requirement: Cooking page identity

The cooking page SHALL be titled `Cocinando: <recipe title> · Casa Icaco` and MUST declare `noindex`.

#### Scenario: Page metadata

- **WHEN** the cooking page metadata is read
- **THEN** the title matches the pattern and the robots meta contains `noindex`

### Requirement: One step per screen

With JavaScript, the cooking page SHALL show exactly one step at a time, with:

- the label `Paso N de M` and a progress bar inside the lower third;
- the step text;
- the ingredients listed in the step's `uses`, as checklist items;
- the step note, when present.

When the step changes, keyboard focus MUST move to the step heading.

#### Scenario: Step with ingredients and note

- **WHEN** the user is on step 2 of 7, which uses two ingredients and has a note
- **THEN** only step 2 is visible, the lower third reads `Paso 2 de 7`, the two ingredients appear as checklist items and the note is shown

### Requirement: Shared ingredient checks

Checklist items in cooking mode SHALL read and write the same session state as the recipe page checklist.

#### Scenario: Checked on the recipe page

- **WHEN** an ingredient was checked on the recipe page and the cook reaches a step that uses it
- **THEN** that ingredient appears checked in cooking mode

### Requirement: Step navigation

The page SHALL offer `Anterior` (secondary) and `Siguiente` (primary). `Anterior` MUST be disabled on the first step. On the last step `Siguiente` MUST read `Terminar` and open the finish screen. ArrowRight and PageDown MUST go forward; ArrowLeft and PageUp MUST go back.

#### Scenario: Keyboard navigation

- **WHEN** the user presses ArrowRight on step 1
- **THEN** step 2 is shown

#### Scenario: First step

- **WHEN** step 1 is shown
- **THEN** `Anterior` is disabled

### Requirement: Step kept in the URL

The current step SHALL be reflected in the URL fragment as `#paso-N`, and loading the page with that fragment MUST open step N. A missing or out-of-range fragment MUST open step 1.

#### Scenario: Accidental reload

- **WHEN** the user reloads the page on step 4
- **THEN** step 4 is shown

#### Scenario: Invalid fragment

- **WHEN** the page loads with `#paso-99` for a recipe with 7 steps
- **THEN** step 1 is shown

### Requirement: Exit and finish

A `Salir` control SHALL be visible on every step and on the finish screen, returning to the recipe page. The finish screen MUST show the heading `¡Buen provecho!`, the recipe's `storage` notes and the primary button `Volver a la receta`.

#### Scenario: Finish

- **WHEN** the user activates `Terminar`
- **THEN** the finish screen shows `¡Buen provecho!`, the storage notes and `Volver a la receta`

### Requirement: Text size controls

Cooking mode, and only cooking mode, SHALL offer `A-` and `A+` buttons with the accessible names `Letra más pequeña` and `Letra más grande`. They change the step content size through the levels 100%, 125%, 150%, 175% and 200%. Each button MUST be disabled at its bound, the current level MUST be announced as `Tamaño de letra: <level>%`, and the level MUST be remembered on the device.

#### Scenario: Increase to the maximum

- **WHEN** the user activates `A+` four times from 100%
- **THEN** the level is 200%, `A+` is disabled and the announcement reads `Tamaño de letra: 200%`

#### Scenario: Level remembered

- **WHEN** the user sets 150% and opens cooking mode for another recipe
- **THEN** the level is 150%

#### Scenario: Not on other pages

- **WHEN** the recipe page or the home page is inspected
- **THEN** no text size control is present

### Requirement: Screen stays awake

When the cooking page starts, it SHALL request a screen wake lock. It MUST request it again when the page becomes visible after being hidden, and MUST release it on exit and on the finish screen. When the browser lacks the feature or refuses the request, cooking MUST continue without any error message.

#### Scenario: Tab hidden and shown

- **WHEN** the page becomes hidden and then visible again
- **THEN** a new screen wake lock request is made

#### Scenario: Unsupported browser

- **WHEN** the browser has no wake lock support
- **THEN** the cooking page works and no error is logged or shown

### Requirement: Layout by orientation

In portrait, the navigation buttons SHALL sit below the step content. In the compact-height landscape condition, `Anterior` MUST sit at the left edge and `Siguiente` at the right edge, with the content between them. In both orientations the navigation, `Salir`, `A-`, `A+` and the lower third MUST stay visible while long step content scrolls inside its own area.

#### Scenario: Phone in landscape

- **WHEN** a step renders at 844 × 390 CSS pixels
- **THEN** `Anterior` lies entirely left of the step content and `Siguiente` entirely right of it

#### Scenario: Long step at maximum size

- **WHEN** the longest step of the catalog renders at 200% on 320 × 568 and on 568 × 320 CSS pixels
- **THEN** there is no horizontal scrolling and every control is fully inside the viewport

### Requirement: Safe areas

No cooking mode control SHALL overlap the safe-area insets on any side.

#### Scenario: Notches emulated

- **WHEN** 44 CSS pixel safe-area insets are emulated on the left and right at 844 × 390, and on the top and bottom at 390 × 844
- **THEN** no control overlaps an inset band

### Requirement: Works without JavaScript

Without JavaScript, the cooking page SHALL list every step in order with the large step text size, and MUST hide the controls that need scripting.

#### Scenario: JavaScript disabled

- **WHEN** the cooking page loads with JavaScript disabled
- **THEN** all steps are visible in order and no navigation, timer or text size button is visible

### Requirement: Audits

The cooking page SHALL pass the accessibility, touch-target, no-overflow and at-most-one-primary-action checks at 320 × 568, 390 × 844, 844 × 390 and 1024 × 768 CSS pixels.

#### Scenario: Audits on a step

- **WHEN** the cooking page end-to-end audits run on step 1 at each viewport
- **THEN** all checks pass

### Requirement: Solarized Light look

Every cooking page SHALL render with the `solarized-light` color theme, with and without JavaScript. The theme MUST cover every element of the page, including the timer dialog and its backdrop, the completion alert, the lower third and the notes. The recipe page and the home page MUST NOT use the theme.

#### Scenario: Cooking page colors

- **WHEN** a cooking page renders step 1
- **THEN** the computed body background is #FDF6E3 and the computed step text color is #073642

#### Scenario: Recipe page unchanged

- **WHEN** the recipe page of the same recipe renders
- **THEN** the computed body background is #FAF6EF

#### Scenario: Audits under the theme

- **WHEN** the cooking page accessibility audit runs at 390 × 844 CSS pixels
- **THEN** it reports zero color-contrast violations
