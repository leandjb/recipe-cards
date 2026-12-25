# recipe-content-rules Specification

## Purpose
Guarantees by automated checks that every published Casa Icaco recipe is honest and consistent: grandmother voice and Colombian vocabulary, truthful diet labels, Celsius temperatures, safety advice as notes, sane quantities, provenance that matches its source and a catalog with no missing recipe.

## Requirements

### Requirement: Voice on recipe text

The voice check SHALL pass on every recipe text field: title, summary, photo alternative text, ingredient names, preparations and household measures, step texts, alternative texts and note texts.

#### Scenario: Informal step

- **WHEN** a step says `Si quieres, agrega sal`
- **THEN** the content check fails with the slug, the field path and the `quieres` violation

#### Scenario: Non-Colombian ingredient name

- **WHEN** an ingredient is named `calabacita`
- **THEN** the content check fails and suggests `calabacín`

### Requirement: Gluten-free consistency

A recipe labeled `gluten-free` SHALL NOT contain an ingredient that matches the gluten keyword list. The list covers wheat, wheat flour, bread, pasta, noodles, couscous, barley, rye, cookies, flour tortillas, soy sauce, oats and beer, each written with its Spanish terms. An ingredient is exempt when its name states a gluten-free alternative.

#### Scenario: Wheat flour in a gluten-free recipe

- **WHEN** a `gluten-free` recipe lists `harina de trigo`
- **THEN** the content check fails and names the ingredient

#### Scenario: Corn flour allowed

- **WHEN** a `gluten-free` recipe lists `harina de maíz`
- **THEN** the gluten rule reports no violation

### Requirement: Dairy-free consistency

A recipe labeled `dairy-free` SHALL NOT contain an ingredient that matches the dairy keyword list. The list covers milk, cheese, yogurt, cream, butter, buttermilk, `kumis`, `arequipe` and kefir, each written with its Spanish terms. Plant-based milks and nut butters are exempt.

#### Scenario: Cheese in a dairy-free recipe

- **WHEN** a `dairy-free` recipe lists `queso campesino`
- **THEN** the content check fails and names the ingredient

#### Scenario: Almond milk allowed

- **WHEN** a `dairy-free` recipe lists `leche de almendras`
- **THEN** the dairy rule reports no violation

### Requirement: Vegetarian consistency

A recipe labeled `vegetarian` SHALL NOT contain an ingredient that matches the meat and seafood keyword list. The list covers chicken, beef, pork, bacon, ham, sausage, chorizo, turkey, fish (tuna, salmon, tilapia, sardine, anchovy), shrimp and seafood, meat broths, unflavored gelatin and Worcestershire sauce, each written with its Spanish terms. Soy meat is exempt.

#### Scenario: Chicken broth in a vegetarian recipe

- **WHEN** a `vegetarian` recipe lists `caldo de pollo`
- **THEN** the content check fails and names the ingredient

### Requirement: Derived low-carb label

A recipe SHALL carry the `low-carb` diet exactly when its source snapshot reports at most 20 grams of carbohydrates per serving. A recipe whose source has no carbohydrate value MUST NOT carry it.

#### Scenario: Label matches source nutrition

- **WHEN** the source reports 10 grams of carbohydrates per serving
- **THEN** the recipe's `diets` include `low-carb`

#### Scenario: Label without support

- **WHEN** the source reports 35 grams and the recipe declares `low-carb`
- **THEN** the content check fails on `diets`

### Requirement: Celsius temperatures

Recipe text SHALL express temperatures in degrees Celsius and MUST NOT mention degrees Fahrenheit.

#### Scenario: Fahrenheit left in a step

- **WHEN** a step says `Precaliente el horno a 350 °F`
- **THEN** the content check fails on that step

### Requirement: Hygiene and leftovers as notes

Hand-washing advice SHALL appear as `food-safety` notes, not as steps, and advice about storing leftovers SHALL appear as `storage` notes. A step text MUST NOT begin with `Lávese las manos`.

#### Scenario: Hand-washing step

- **WHEN** the first step is `Lávese las manos con agua y jabón.`
- **THEN** the content check fails and asks for a `food-safety` note

### Requirement: Sanity limits

No ingredient measured in `g` or `ml` SHALL exceed 1000. An ingredient whose name starts with the word `sal` and that is measured in grams MUST NOT exceed 2.5 grams per portion.

#### Scenario: Too much salt

- **WHEN** an ingredient `sal` has `unit: g` and `quantity: 5`
- **THEN** the content check fails on that ingredient

### Requirement: Provenance matches the source

A recipe's `source.url` SHALL equal the URL of its snapshot, and `photo.source` SHALL equal the image URL recorded in that snapshot.

#### Scenario: Photo from another page

- **WHEN** `photo.source` differs from the snapshot's image URL
- **THEN** the content check fails on `photo.source`

### Requirement: Catalog completeness

Every source snapshot SHALL have one adapted recipe that passes schema and content validation, and no recipe MAY exist without a snapshot.

#### Scenario: Missing adaptation

- **WHEN** a snapshot exists for `ensalada-de-quinoa` and no recipe folder exists for it
- **THEN** the catalog completeness test fails and names `ensalada-de-quinoa`

#### Scenario: Orphan recipe

- **WHEN** a recipe folder exists with no snapshot
- **THEN** the catalog completeness test fails and names the folder

### Requirement: Appliance mentions need a method

When a step or an alternative mentions `freidora de aire`, `microondas` or `olla a presión`, the recipe MUST list the matching method (`air-fried`, `microwaved` or `pressure-cooked`) in its methods or alternatives. Notes MAY mention an appliance freely.

#### Scenario: Air fryer step without the method

- **WHEN** a step says `Cocine el salmón en la freidora de aire` and neither the methods nor the alternatives contain `air-fried`
- **THEN** the content check fails on that step

#### Scenario: Reheating note

- **WHEN** only a note says `Recaliente en el microondas` and the recipe has no `microwaved` method or alternative
- **THEN** the content check reports no appliance issue

### Requirement: Appliance methods need a mention

When a recipe lists `air-fried`, `microwaved` or `pressure-cooked` in its methods or alternatives, at least one of its text fields MUST mention the matching appliance.

#### Scenario: Air fryer alternative without text

- **WHEN** an alternative uses `air-fried` and no recipe text mentions `freidora de aire`
- **THEN** the content check fails on that alternative

#### Scenario: Consistent recipe

- **WHEN** an alternative uses `air-fried` and its text mentions `freidora de aire`
- **THEN** the content check reports no appliance issue

#### Scenario: Published catalog

- **WHEN** the recipe checker runs on every published recipe
- **THEN** it reports no appliance issue
