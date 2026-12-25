# recipe-page Specification

## Purpose
Presents one Casa Icaco recipe so that an older home cook can read it, gather the ingredients and follow the steps: large text, clear quantities, notes that cannot be missed, honest attribution and a simple way to report mistakes.

## Requirements

### Requirement: Recipe page route

Each recipe SHALL have a page at `/recipe-cards/recetas/<slug>/` titled `<recipe title> · Casa Icaco`, with the recipe summary as its description.

#### Scenario: Open a recipe

- **WHEN** a browser requests `/recipe-cards/recetas/pollo-con-mole/`
- **THEN** the response status is 200, the main heading is the recipe title and the document title is `Pollo con mole · Casa Icaco`

### Requirement: Hero photo with credit

The page SHALL show the recipe photo with its alternative text, never wider than 600 CSS pixels, loaded eagerly with high fetch priority, followed by the caption `Foto: <photo.credit>`.

#### Scenario: Hero image

- **WHEN** the build-output check reads a recipe page
- **THEN** the hero image has the recipe's alternative text, `fetchpriority="high"`, no lazy loading, and the credit caption

### Requirement: Recipe facts

The page SHALL show:

- the difficulty rating;
- the total time with preparation and cooking times;
- every cooking method with its icon;
- every alternative method with its text;
- every flavor of the recipe;
- every diet as a badge.

#### Scenario: Facts shown

- **WHEN** a recipe with difficulty 3, 20 and 45 minutes, methods `boiled` and `stewed`, and one pressure-cooker alternative is rendered
- **THEN** the page shows `Media`, `1 hora y 5 minutos`, both method labels and the alternative text

### Requirement: Origin section

When the recipe has an origin, the page SHALL show an origin section naming the region, optional city and country. It MUST include a link to the region's Spanish Wikipedia page that opens in a new tab with `rel="noopener noreferrer"` and announces that it opens a new tab. Recipes without an origin MUST NOT show the section.

#### Scenario: Recipe with origin

- **WHEN** a recipe with origin `Puebla`, `México` is rendered
- **THEN** the origin section names `Puebla` and `México` and links to the recipe's `es.wikipedia.org` URL with `target="_blank"` and `rel="noopener noreferrer"`

#### Scenario: Recipe without origin

- **WHEN** a recipe without origin is rendered
- **THEN** no origin section is present

### Requirement: Ingredient wording

Each ingredient SHALL be written in full Spanish words from the copy module, with Colombian number formatting:

| Unit | Wording | Example |
|---|---|---|
| `g`, `ml` | `<quantity> <unit word> de <name>`, then preparation and household measure | `250 gramos de presas de pollo sin piel (2 presas medianas)`, `2,5 mililitros de aceite (media cucharadita)` |
| `unit` | Fractions as `½`, `¼`, `¾` | `½ cebolla, picada finita` |
| `pinch` | `<Name>: una pizca` | |
| `to-taste` | `<Name>: al gusto` | |

#### Scenario: Grams with household measure

- **WHEN** an ingredient has quantity 250, unit `g`, name `presas de pollo sin piel` and household `2 presas medianas`
- **THEN** it reads `250 gramos de presas de pollo sin piel (2 presas medianas)`

#### Scenario: Singular unit word

- **WHEN** an ingredient has quantity 1 and unit `g`
- **THEN** the unit word is `gramo`

### Requirement: Ingredient checklist

The ingredient list, titled `Ingredientes para 1 persona`, SHALL render each ingredient as a large checklist item. Checked items MUST be kept in session storage per recipe, so they survive a reload of the recipe page.

#### Scenario: Checks survive reload

- **WHEN** the user checks two ingredients and reloads the page
- **THEN** the same two ingredients are checked

#### Scenario: Checks cleared after visiting the catalog

- **WHEN** the user checks ingredients, opens the home page and returns to the recipe
- **THEN** no ingredient is checked

### Requirement: Steps and notes

Steps SHALL be an ordered list with large numbers. A step with `minutes` MUST show its duration, and a step with a note MUST show the note right after its text. General notes MUST follow the steps, in their declared order, each rendered with its note type.

#### Scenario: Step with timed hint and note

- **WHEN** a step has 30 minutes and a `food-safety` note
- **THEN** the step shows `30 minutos` and the note with the label `Cocina segura`

### Requirement: Source attribution

The page SHALL state that the recipe is adapted from MedlinePlus, National Library of Medicine, name the original author, and link to the source page.

#### Scenario: Attribution

- **WHEN** a recipe by `Héroe de Alimentos` is rendered
- **THEN** the attribution names MedlinePlus and `Héroe de Alimentos` and links to the recipe's `source.url`

### Requirement: Error reporting

The page SHALL offer a `Reportar un error en esta receta` link that opens, in a new tab, a new GitHub issue for `leandjb/recipe-cards`. The issue MUST be pre-filled with the title `Error en la receta: <title>` and a body containing the recipe page URL.

#### Scenario: Report link

- **WHEN** the report link of `Pollo con mole` is read
- **THEN** it targets `https://github.com/leandjb/recipe-cards/issues/new` with the encoded title `Error en la receta: Pollo con mole` and a body containing the absolute recipe URL

### Requirement: Share metadata

The page SHALL declare the recipe photo as `og:image` with an absolute URL, the recipe title as `og:title`, the summary as `og:description` and `og:type` `article`, so that messaging apps show a preview.

#### Scenario: Shared in a messaging app

- **WHEN** the metadata of a recipe page is read
- **THEN** `og:image` is an absolute URL of a JPEG rendition of the recipe photo at most 600 pixels wide

### Requirement: Editorial recipe layout

The recipe hero photo SHALL have the `media` radius. The main sections of the recipe page (ingredients, steps, notes and source attribution) MUST be separated by a hairline rule in the `rule` color, with no border box around any section.

#### Scenario: Hero photo corners

- **WHEN** a recipe page renders at 390 × 844 CSS pixels
- **THEN** the hero photo has a computed border radius of 12px

#### Scenario: Section separators

- **WHEN** a recipe page with general notes renders
- **THEN** each main section after the first has a 1px top border in the `rule` color
- **AND** no main section has a border on its other sides
