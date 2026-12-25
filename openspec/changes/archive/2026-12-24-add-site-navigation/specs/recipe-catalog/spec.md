# Spec Delta

## ADDED Requirements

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
