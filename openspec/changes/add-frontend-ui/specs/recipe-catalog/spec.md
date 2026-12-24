# Spec Delta

## Purpose

Lets older home cooks find a healthy recipe from the home page by tapping a few large filter chips, with a clear result count and results that survive reloads and back navigation.

## ADDED Requirements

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

The equipment group SHALL show the recipes that can be cooked with only the selected equipment, considering either the recipe's methods or the methods obtained by applying one of its alternatives. Recipes that need no equipment MUST always match.

#### Scenario: Air fryer instead of oven

- **WHEN** the user selects `Estufa` and `Freidora de aire`, and a recipe uses `sauteed` and `oven-baked` with an alternative replacing `oven-baked` by `air-fried`
- **THEN** that recipe is visible

#### Scenario: Missing equipment

- **WHEN** the user selects only `Microondas`
- **THEN** no visible recipe requires a stove, oven, air fryer, grill or pressure cooker in every one of its options

### Requirement: Filters in the URL

The selected filters SHALL be reflected in the page URL with ASCII Spanish parameters (`comida`, `dieta`, `sabor`, `cocina`, `dificultad`) and Spanish slugs as values. Loading a URL with these parameters MUST restore the selection and the results; unknown values MUST be ignored.

#### Scenario: Reload keeps the selection

- **WHEN** the user selects `Cena` and `Sin gluten` and reloads the page
- **THEN** the URL contains `comida=cena` and `dieta=sin-gluten`, both chips are selected and the same recipes are visible

#### Scenario: Unknown value

- **WHEN** the page loads with `?comida=merienda-galactica`
- **THEN** the value is ignored and all recipes are visible

### Requirement: Result count and clearing

The page SHALL announce the visible count as `Mostrando <n> de <total> recetas` in a polite live region, and SHALL offer a `Quitar filtros` action while any chip is selected. That action MUST deselect all chips and show every recipe.

#### Scenario: Count update

- **WHEN** the user selects a chip that leaves 12 recipes
- **THEN** the live region text becomes `Mostrando 12 de <total> recetas`

#### Scenario: Clear all

- **WHEN** the user activates `Quitar filtros`
- **THEN** no chip is selected, all recipes are visible and the URL has no filter parameters

### Requirement: Empty state

When no recipe matches, the page SHALL show a message in the grandmother voice and the `Quitar filtros` action, instead of an empty grid.

#### Scenario: No match

- **WHEN** the selected filters match no recipe
- **THEN** the empty-state message and the `Quitar filtros` action are visible and the count says `Mostrando 0 de <total> recetas`

### Requirement: Works without JavaScript

Without JavaScript, the home page SHALL list every recipe card and MUST NOT show non-working filter controls.

#### Scenario: JavaScript disabled

- **WHEN** the home page loads with JavaScript disabled
- **THEN** every card is visible and no filter group is visible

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
