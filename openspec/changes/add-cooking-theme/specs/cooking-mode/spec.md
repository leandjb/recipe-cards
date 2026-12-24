# Spec Delta

## ADDED Requirements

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
