import type { Recipe } from './schema.ts';

export type TextField = readonly [path: string, text: string];

// Every Spanish text field of a recipe that readers see, with its field path.
export function recipeTextFields(recipe: Recipe): TextField[] {
  const optional = (path: string, text: string | undefined): TextField[] =>
    text === undefined ? [] : [[path, text]];
  return [
    ['title', recipe.title],
    ['summary', recipe.summary],
    ['photo.alt', recipe.photo.alt],
    ...recipe.ingredients.flatMap((item, index): TextField[] => [
      [`ingredients.${String(index)}.name`, item.name],
      ...optional(`ingredients.${String(index)}.preparation`, item.preparation),
      ...optional(`ingredients.${String(index)}.household`, item.household),
    ]),
    ...recipe.steps.flatMap((step, index): TextField[] => [
      [`steps.${String(index)}.text`, step.text],
      ...optional(`steps.${String(index)}.note.text`, step.note?.text),
    ]),
    ...(recipe.alternatives ?? []).map((alternative, index): TextField => [
      `alternatives.${String(index)}.text`,
      alternative.text,
    ]),
    ...(recipe.notes ?? []).map((note, index): TextField => [
      `notes.${String(index)}.text`,
      note.text,
    ]),
  ];
}
