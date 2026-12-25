# recipe-catalog Specification

## Purpose
Lets older home cooks find a healthy recipe from the home page by tapping a few large filter chips, with a clear result count and results that survive reloads and back navigation.

## Requirements

### Requirement: Recipe cards

The home page SHALL list one card per published recipe, sorted by title with Spanish collation. Each card MUST show:

- the photo and the title;
- the difficulty rating;
- the total time;
- the main flavors of the recipe;
- a `Baja en carbohidratos` badge when the recipe has the `low-carb` diet.

The whole card MUST be one link to the recipe page whose accessible name is the title.

#### Scenario: Card content

- **WHEN** the home page is rendered with the published catalog
- **THEN** the number of cards equals the number of recipes
- **AND** each card links to `/recipe-cards/recetas/<slug>/` with the recipe title as accessible name

### Requirement: Filter groups

The home page SHALL offer five filter groups of chips, each with a visible heading. Each group heading MUST show how many of its chips are selected.

| Group heading | Chips |
|---|---|
| `Tipo de comida` | All meal types |
| `Dieta` | All diets, including `Baja en carbohidratos` |
| `Sabor` | The six main flavors |
| `¿Qué tiene en su cocina?` | The six equipment items |
| `Dificultad` | Levels 1 to 5 with their words |

#### Scenario: Groups rendered

- **WHEN** the home page loads with JavaScript enabled
- **THEN** the five groups are present with their chips and the meal type group is expanded

### Requirement: Filter semantics

Selected chips SHALL combine with OR within the meal type, diet, flavor and difficulty groups, and with AND across groups. With no chip selected in a group, that group does not restrict results.

#### Scenario: Two meal types and one diet

- **WHEN** the user selects `Cena`, `Almuerzo` and `Sin gluten`
- **THEN** exactly the recipes that are (dinner or lunch) and gluten-free are visible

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

### Requirement: Filters in the URL

The selected filters SHALL be reflected in the page URL with ASCII Spanish parameters (`comida`, `dieta`, `sabor`, `cocina`, `dificultad`) and Spanish slugs as values. Loading a URL with these parameters MUST restore the selection and the results; unknown values MUST be ignored.

#### Scenario: Reload keeps the selection

- **WHEN** the user selects `Cena` and `Sin gluten` and reloads the page
- **THEN** the URL contains `comida=cena` and `dieta=sin-gluten`, both chips are selected and the same recipes are visible

#### Scenario: Unknown value

- **WHEN** the page loads with `?comida=merienda-galactica`
- **THEN** the value is ignored and all recipes are visible

### Requirement: Result count and clearing

The page SHALL announce the visible range in a polite live region. With matches, the text MUST be `Mostrando <first> a <last> de <matches> recetas`, where `<matches>` is the number of recipes that match the filters; with exactly one match it MUST be `Mostrando 1 de 1 receta`; with no match it MUST be `Mostrando 0 de <total> recetas`, where `<total>` is the catalog size. No number in the text MAY exceed `<matches>` when there are matches. The page SHALL offer exactly one `Quitar filtros` action, shown while any chip is selected. That action MUST deselect all chips and show the first page of the whole catalog.

#### Scenario: Count update

- **WHEN** the user selects a chip that leaves 30 recipes
- **THEN** the live region text becomes `Mostrando 1 a 12 de 30 recetas`

#### Scenario: Clear all

- **WHEN** the user activates `Quitar filtros`
- **THEN** no chip is selected, the first 12 recipes of the catalog are visible and the URL has no filter or page parameters

#### Scenario: Count without filters

- **WHEN** the home page loads with JavaScript and no filter in the URL
- **THEN** the live region text is `Mostrando 1 a 12 de <total> recetas` and each card is counted once

#### Scenario: Single match

- **WHEN** the selected filters match exactly one recipe
- **THEN** the live region text is `Mostrando 1 de 1 receta`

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

### Requirement: Image loading budget

On the home page:

- only the first three card photos SHALL load eagerly; every other photo MUST load lazily;
- every photo MUST declare its width and height;
- no rendition MAY be wider than 600 pixels.

#### Scenario: Budget check on the build

- **WHEN** the build-output check reads the home page
- **THEN** exactly three card images are eager, the rest have `loading="lazy"`, all have `width` and `height`, and no `srcset` candidate exceeds `600w`

### Requirement: Checklist reset on the catalog

Loading the home page SHALL clear every stored ingredient-checklist state, so a cook starts a new recipe with an empty checklist.

#### Scenario: Return to the catalog

- **WHEN** the user returns to the home page after checking ingredients in a recipe
- **THEN** no checklist state remains in session storage

### Requirement: Home introduction

The home page SHALL open with an introduction that shows the brand mark as a decorative image, the slogan as the only `h1`, and the catalog lead text. The catalog section that follows MUST have the `id` `recetas` and the `h2` heading `Recetas saludables`.

#### Scenario: Introduction content

- **WHEN** the home page renders
- **THEN** there is exactly one `h1` and it reads `Recetas saludables con la sazón de las abuelas`
- **AND** the lead `Elija los filtros que necesita y encuentre una receta para cocinar hoy.` follows it
- **AND** the decorative mark is hidden from assistive technology

#### Scenario: Catalog anchor

- **WHEN** the home page renders
- **THEN** an element with `id="recetas"` contains the `h2` `Recetas saludables`, the filters and the recipe cards

#### Scenario: Image budget unchanged

- **WHEN** the build-output image budget check reads the home page
- **THEN** it still finds exactly three eager card images and no other raster image in the introduction

### Requirement: Editorial recipe cards

Recipe cards SHALL have no border box, no background box and no shadow. The photo MUST have the `media` radius and a 4:3 aspect ratio. The title MUST use the display typeface, and the time and flavors line MUST use the `text-muted` role. On hover or keyboard focus, the title underline MUST become thicker.

#### Scenario: Card styles

- **WHEN** the home page renders at 390 × 844 CSS pixels
- **THEN** each card has a computed border width of 0, a transparent background and no box shadow
- **AND** each card photo has a computed border radius of 12px

#### Scenario: Card focus

- **WHEN** a keyboard user focuses a card link
- **THEN** the focus ring is visible and the title underline thickness is at least 2px

### Requirement: Ruled filter groups

Catalog filter groups SHALL be separated by a hairline rule in the `rule` color instead of a 2 px border. The filter panel MUST NOT be drawn as a box.

#### Scenario: Filter separators

- **WHEN** the home page renders with JavaScript at 1440 × 900 CSS pixels
- **THEN** every filter group except the last has a 1px bottom border in the `rule` color
- **AND** the filter panel has no border and no background other than `page`

### Requirement: Introduction color band

The home introduction SHALL sit on a `surface` color band that spans the full viewport width, while its text stays aligned with the page content column.

#### Scenario: Full-width band

- **WHEN** the home page renders at 1440 × 900 CSS pixels
- **THEN** the introduction background is the `surface` color and spans from the left to the right edge of the viewport
- **AND** the left edge of the `h1` lines up with the left edge of the catalog heading within 1 CSS pixel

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
