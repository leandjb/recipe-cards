# recipe-schema Specification

## Purpose
Defines the structure of a Casa Icaco recipe file: English keys, Spanish values, single-portion quantities, typed classifications and references between ingredients and steps. Every recipe is validated the same way at build time, by the command-line checker and by the tests.

## Requirements

### Requirement: One folder per recipe

Each recipe SHALL be stored as `src/content/recipes/<slug>/recipe.yaml` with its photo at `src/content/recipes/<slug>/photo.jpg`. The slug MUST be kebab-case ASCII and MUST equal the slug of its source page.

#### Scenario: Recipe folder

- **WHEN** the recipe `pollo-con-mole` exists
- **THEN** `src/content/recipes/pollo-con-mole/recipe.yaml` and `src/content/recipes/pollo-con-mole/photo.jpg` both exist

### Requirement: Description fields

A recipe SHALL have:

- a `title` of 3–80 characters;
- a `summary` of at most 200 characters;
- a `photo` with `file` (relative path to the photo), `alt` (10–150 characters), `source` (HTTPS URL of the original image) and `credit`.

#### Scenario: Missing alternative text

- **WHEN** a recipe omits `photo.alt`
- **THEN** validation fails with the file path and the field path `photo.alt`

### Requirement: Classification fields

A recipe SHALL have:

- `difficulty`, an integer from 1 (very easy) to 5 (very hard);
- `flavors`, a non-empty list of unique flavor ids that includes at least one basic taste;
- `methods`, a non-empty list of unique cooking method ids;
- `mealTypes`, a non-empty list of unique meal type ids;
- `diets`, a list of unique diet ids.

Every id MUST belong to its catalog.

#### Scenario: Flavors without a basic taste

- **WHEN** a recipe declares `flavors: [smoky, herbal]`
- **THEN** validation fails because no basic taste (`sweet`, `salty`, `sour`, `bitter`, `umami`) is present

#### Scenario: Unknown method

- **WHEN** a recipe declares `methods: [sous-vide]`
- **THEN** validation fails and names the unknown id

### Requirement: Flavor catalog

The flavor catalog SHALL contain these ids:

| Group | Ids |
|---|---|
| Basic tastes | `sweet`, `salty`, `sour`, `bitter`, `umami` |
| Chemical sensations | `spicy`, `cooling`, `astringent` |
| Aromas | `smoky`, `citrusy`, `herbal`, `spiced`, `toasted`, `earthy`, `dairy`, `fruity`, `floral` |

The main flavors offered as filters MUST be the five basic tastes plus `spicy`.

#### Scenario: Main flavors

- **WHEN** the catalog's main flavors are listed
- **THEN** they are exactly `sweet`, `salty`, `sour`, `bitter`, `umami` and `spicy`

### Requirement: Times

A recipe SHALL have `times.prepMinutes` and `times.cookMinutes`, each an integer from 0 to 600, with a sum greater than 0.

#### Scenario: No time at all

- **WHEN** both times are 0
- **THEN** validation fails on `times`

### Requirement: Single-portion ingredients

Ingredient quantities SHALL describe one portion for one person, and a recipe MUST NOT declare a servings or yield field. Each ingredient MUST have:

- a unique kebab-case `id`;
- a `unit` among `g`, `ml`, `unit`, `pinch` and `to-taste`;
- a Spanish `name`;
- optionally `preparation` and `household`.

#### Scenario: Yield field rejected

- **WHEN** a recipe declares `servings: 4`
- **THEN** validation fails because the field is not allowed

#### Scenario: Duplicate ingredient id

- **WHEN** two ingredients share the id `tomate`
- **THEN** validation fails and names the duplicated id

### Requirement: Units and household measures

Quantities SHALL follow these rules per unit:

| Unit | `quantity` | `household` |
|---|---|---|
| `g`, `ml` | Required; an integer from 1 to 1000, or a multiple of 0.5 below 10 | Required |
| `unit` | Required; a multiple of 0.25, greater than 0 | Optional |
| `pinch`, `to-taste` | Forbidden | Optional |

#### Scenario: Grams without household measure

- **WHEN** an ingredient has `unit: g`, `quantity: 200` and no `household`
- **THEN** validation fails on that ingredient's `household`

#### Scenario: Pinch with a quantity

- **WHEN** an ingredient has `unit: pinch` and `quantity: 1`
- **THEN** validation fails on that ingredient's `quantity`

### Requirement: Steps

A recipe SHALL have at least one step. Each step MUST have:

- a `text` of at most 300 characters;
- optionally `minutes`, an integer from 1 to 240;
- optionally `uses`, a list of ingredient ids that MUST exist;
- optionally one typed `note`.

Every ingredient MUST be referenced by at least one step.

#### Scenario: Unknown ingredient reference

- **WHEN** a step declares `uses: [cebolla]` and no ingredient has that id
- **THEN** validation fails and names `cebolla`

#### Scenario: Unused ingredient

- **WHEN** an ingredient is not listed in any step's `uses`
- **THEN** validation fails and names the ingredient

### Requirement: Typed notes

General `notes` and step notes SHALL each have a `type` from the note type catalog and a `text` of at most 300 characters.

#### Scenario: Unknown note type

- **WHEN** a note declares `type: tip`
- **THEN** validation fails and names the type

### Requirement: Alternative methods

A recipe MAY declare `alternatives`. Each alternative MUST declare:

- `replaces`, a method listed in `methods`;
- `method`, a catalog method not listed in `methods`;
- `text`, of at most 300 characters;
- optionally `minutes`.

#### Scenario: Air fryer alternative

- **WHEN** a recipe with `methods: [oven-baked]` declares an alternative replacing `oven-baked` with `air-fried`
- **THEN** validation passes

#### Scenario: Alternative replaces an unused method

- **WHEN** an alternative declares `replaces: fried` and `fried` is not in `methods`
- **THEN** validation fails on `alternatives`

### Requirement: Optional origin

A recipe MAY declare `origin` with `country`, `region`, optional `city` and `wikipedia`. The `wikipedia` value MUST be an HTTPS URL on `es.wikipedia.org` under `/wiki/`.

#### Scenario: Wrong Wikipedia language

- **WHEN** `origin.wikipedia` is `https://en.wikipedia.org/wiki/Puebla`
- **THEN** validation fails on `origin.wikipedia`

### Requirement: Source attribution fields

A recipe SHALL declare `source` with:

- `publisher` (`MedlinePlus`);
- `author`;
- `url`, its source page URL on `medlineplus.gov/spanish/recetas/`;
- `retrievedAt`, an ISO date.

#### Scenario: Source outside MedlinePlus

- **WHEN** `source.url` points to another host
- **THEN** validation fails on `source.url`

### Requirement: Build fails on invalid recipes

The site build and the recipe checker SHALL fail when any recipe is invalid. Each error MUST report the recipe slug and the field path.

#### Scenario: Invalid recipe blocks the build

- **WHEN** one recipe has `difficulty: 7` and the site is built
- **THEN** the build fails and reports the slug and `difficulty`
