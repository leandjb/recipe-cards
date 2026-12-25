# Spec Delta

## MODIFIED Requirements

### Requirement: Equipment filter

The equipment group SHALL show the recipes that can be cooked with only the selected equipment, considering either the recipe's methods or the methods obtained by applying one of its alternatives. A recipe MUST match only when one of its equipment options is not empty and every item of that option is selected. Recipes that need no equipment MUST NOT match while any equipment chip is selected, and MUST match while no equipment chip is selected.

#### Scenario: Air fryer instead of oven

- **WHEN** the user selects `Estufa` and `Freidora de aire`, and a recipe uses `sauteed` and `oven-baked` with an alternative replacing `oven-baked` by `air-fried`
- **THEN** that recipe is visible

#### Scenario: Missing equipment

- **WHEN** the user selects only `Microondas`
- **THEN** no visible recipe requires a stove, oven, air fryer, grill or pressure cooker in every one of its options

#### Scenario: Only the air fryer

- **WHEN** the user selects only `Freidora de aire`
- **THEN** every matching recipe has `air-fried` in its methods or in one of its alternatives
- **AND** no recipe whose only method is `no-cook` matches

#### Scenario: No-cook recipes without an equipment selection

- **WHEN** no equipment chip is selected
- **THEN** recipes whose only method is `no-cook` match, subject to the other groups

### Requirement: Result count and clearing

The page SHALL announce the visible range in a polite live region. With matches, the text MUST be `Mostrando <first> a <last> de <matches> recetas`, where `<matches>` is the number of recipes that match the filters; with exactly one match it MUST be `Mostrando 1 de 1 receta`; with no match it MUST be `Mostrando 0 de <total> recetas`, where `<total>` is the catalog size. No number in the text MAY exceed `<matches>` when there are matches. The page SHALL offer exactly one `Quitar filtros` action, shown while any chip is selected. That action MUST deselect all chips and show the first page of the whole catalog.

#### Scenario: Count update

- **WHEN** the user selects a chip that leaves 30 recipes
- **THEN** the live region text becomes `Mostrando 1 a 12 de 30 recetas`

#### Scenario: Count without filters

- **WHEN** the home page loads with JavaScript and no filter in the URL
- **THEN** the live region text is `Mostrando 1 a 12 de <total> recetas` and each card is counted once

#### Scenario: Single match

- **WHEN** the selected filters match exactly one recipe
- **THEN** the live region text is `Mostrando 1 de 1 receta`

#### Scenario: Clear all

- **WHEN** the user activates `Quitar filtros`
- **THEN** no chip is selected, the first 12 recipes of the catalog are visible and the URL has no filter or page parameters

#### Scenario: One clear action

- **WHEN** the home page renders, with or without a selected chip and with or without matches
- **THEN** the page contains exactly one control named `Quitar filtros`

### Requirement: Empty state

When no recipe matches, the page SHALL show a message in the grandmother voice and the single `Quitar filtros` action, instead of an empty grid, and MUST hide the pagination controls.

#### Scenario: No match

- **WHEN** the selected filters match no recipe
- **THEN** the empty-state message and exactly one visible `Quitar filtros` action are present, the pagination controls are hidden and the count says `Mostrando 0 de <total> recetas`

#### Scenario: Clear action in reach on every viewport

- **WHEN** the selected filters match no recipe at 320 × 568, 390 × 844, 844 × 390, 768 × 1024, 1024 × 768 and 1440 × 900 CSS pixels
- **THEN** the `Quitar filtros` action is visible, its touch target is at least 48 × 48 CSS pixels and the page has no horizontal overflow

### Requirement: Works without JavaScript

Without JavaScript, the home page SHALL list every recipe card and MUST NOT show non-working filter or pagination controls.

#### Scenario: JavaScript disabled

- **WHEN** the home page loads with JavaScript disabled
- **THEN** every card is visible, no filter group is visible and no pagination control is visible

## ADDED Requirements

### Requirement: Catalog pagination

With JavaScript, the catalog SHALL show the matching recipes in pages of 12 cards, in title order. The filters MUST apply to the whole catalog before paging, and any filter change MUST return to page 1. While there is more than one page, the page SHALL show `Anterior` and `Siguiente` buttons and the text `Página <n> de <m>`; the button that has no page to go to MUST be disabled. Changing the page MUST move keyboard focus to the catalog heading.

#### Scenario: First page

- **WHEN** the home page loads with JavaScript and no parameter
- **THEN** exactly the first 12 cards in title order are visible and the text reads `Página 1 de <m>` with `<m>` equal to the catalog size divided by 12, rounded up

#### Scenario: Next page

- **WHEN** the user activates `Siguiente` on page 1
- **THEN** cards 13 to 24 of the matching recipes are visible, the text reads `Página 2 de <m>` and focus is on the `Recetas saludables` heading

#### Scenario: Filter returns to page 1

- **WHEN** the user is on page 2 and selects a chip
- **THEN** the visible cards are the first 12 matching recipes, or all of them if fewer, in title order

#### Scenario: Single page

- **WHEN** the selected filters match 12 recipes or fewer
- **THEN** the pagination controls are hidden

#### Scenario: Pagination on a phone

- **WHEN** the catalog renders with more than one page at 320 × 568 CSS pixels
- **THEN** the pagination buttons have touch targets of at least 48 × 48 CSS pixels and the page has no horizontal overflow

### Requirement: Page in the URL

The current page SHALL be kept in the `pagina` URL parameter, which MUST be omitted on page 1. Loading a URL with `pagina` MUST restore that page after the filters are applied. A value that is not a whole number MUST be treated as page 1, and a number above the last page MUST be treated as the last page.

#### Scenario: Reload keeps the page

- **WHEN** the user goes to page 2 and reloads
- **THEN** the URL contains `pagina=2` and the same 12 cards are visible

#### Scenario: Page out of range

- **WHEN** the page loads with `?pagina=999`
- **THEN** the last page is shown

#### Scenario: Invalid page

- **WHEN** the page loads with `?pagina=dos`
- **THEN** page 1 is shown and the URL has no `pagina` parameter
