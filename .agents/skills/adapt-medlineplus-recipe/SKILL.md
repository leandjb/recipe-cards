---
name: adapt-medlineplus-recipe
description: Use this skill when importing, adapting, fixing or reviewing a Casa Icaco recipe YAML file, or when the user mentions MedlinePlus, portions, ingredients, household measures, recipe photos or the recipe checker — even if they only say 'add a recipe' or 'fix this dish'.
compatibility: Requires Docker and the project container.
---

# Adapt a MedlinePlus recipe

Each Casa Icaco recipe is a MedlinePlus recipe rewritten for one person, in metric units, in the grandmother voice. The importer fills the facts. You fill the judgment fields. The checker decides when you are done.

## Workflow

Copy this checklist and tick it for each recipe:

```text
- [ ] 1. Snapshot, photo and scaffold exist (import if not)
- [ ] 2. Read the snapshot: servings, ingredients, instructions, carbohydrates
- [ ] 3. Fill the judgment fields in recipe.yaml
- [ ] 4. Run the checker and fix every issue
- [ ] 5. Format the file with Prettier
```

1. Import one recipe, or the whole catalog, when its files are missing:

   ```sh
   docker compose run --rm app pnpm import:medlineplus --slug <slug>
   ```

   This writes `data/medlineplus/<slug>.json`, `src/content/recipes/<slug>/photo.jpg` and a scaffold `recipe.yaml`. It never overwrites an adapted `recipe.yaml`.

2. Read `data/medlineplus/<slug>.json`. Its `servings` is the divisor for every quantity.
3. Fill `summary`, `photo.alt`, `difficulty`, `flavors`, `methods`, `alternatives`, `origin`, `ingredients`, `steps` and `notes`. The format and a complete example are in `tests/fixtures/recipes/valid/pollo-con-mole/recipe.yaml`.
4. Check the recipe:

   ```sh
   docker compose run --rm app pnpm recipes:check <slug>
   ```

   Each line reads `slug path: message`. Fix the content, never the rules. Repeat until it exits 0.

5. Format the file:

   ```sh
   docker compose run --rm app pnpm exec prettier --write src/content/recipes/<slug>/recipe.yaml
   ```

## Fields you must not change

The importer owns these, and the checker compares several of them with the snapshot:

- `title` may be reworded only to fix the voice or a non-Colombian word. Keep the dish recognizable.
- `photo.file`, `photo.source`, `photo.credit`, `times`, `mealTypes` and the whole `source` block stay as scaffolded.
- `diets` stay as the source labels them. `low-carb` is derived from the source carbohydrates (at most 20 g per serving), so never add or remove it by hand.
- Never edit `photo.jpg`. Re-run the importer with `--refresh` instead; the photo test compares its hash.

## Quantities for one portion

- Divide every source quantity by `servings`.
- Convert cups and spoons: liquids to `ml`, solids to `g` with the table in `references/conversions.md`. Read that file whenever you convert a quantity.
- Round to whole numbers at 20 or more, and to a multiple of 0.5 below 10. Between 10 and 20, round to a whole number.
- Give every `g` and `ml` ingredient a `household` measure, such as `1 cucharada`, `media taza` or `2 presas`.
- Use `unit` for countable items, in multiples of 0.25. Use `pinch` or `to-taste` for salt and spices without a quantity.
- When division gives an impractical amount, such as a seventh of a chicken or an eighth of an egg, adapt to a practical portion: `2 presas`, `1 huevo pequeño`. For breads and cakes, use an individual technique: a mug, a ramekin or one muffin cup.
- Keep salt at 2.5 g or less per portion, and any `g` or `ml` amount at 1000 or less.

## Text

- Follow the `write-casa-icaco-copy` skill for the voice: `usted`, Colombian words, sentences of 25 words or fewer.
- Write temperatures in Celsius only. `references/conversions.md` has the oven table.
- Move hand-washing into a `food-safety` note, and leftover advice into a `storage` note. No step may begin with hand-washing.
- Add a `grandma-secret` note when there is a genuine tip. Do not invent one.
- Write `photo.alt` from the dish itself: what is on the plate, in 10 to 150 characters.

## Classification

- `difficulty`: rate with `references/difficulty-rubric.md`. Read it before rating.
- `flavors`: list the basic tastes first (at least one), then sensations and aromas that clearly apply.
- `methods`: list every cooking method used. Add `alternatives` when an oven step works in an air fryer, or a long simmer in a pressure cooker.
- `origin`: only for a recognizably traditional dish with a Spanish Wikipedia article for its region. Otherwise omit it. Never invent one.

## Steps

- Give `minutes` only to passive or timed actions: simmer, bake, rest.
- List in `uses` every ingredient the step handles. Every ingredient must appear in at least one step.

## Gotchas

- `plátano` alone means banana to the checker; write `plátano verde` or `plátano maduro` for the cooking plantain, or `banano` for the fruit.
- `pimentón` means bell pepper in Colombia, not paprika.
- `bocadillo` means guava paste in Colombia. The snack meal type is `Refrigerio`.
- A diet label must survive the keyword check. A `gluten-free` recipe cannot list `harina de trigo`, and a `vegetarian` one cannot list `caldo de pollo`. If the source label contradicts its own ingredient, swap in an equivalent that keeps the label: `caldo de verduras`, `harina de maíz`.
