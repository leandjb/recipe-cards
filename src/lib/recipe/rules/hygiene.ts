import type { ContentRule } from './rule.ts';

// "Lavese las manos" with its accent, written as an escape so this file stays ASCII.
const HAND_WASHING = /^\s*l\u00e1vese las manos/iu;

export const hygieneRule: ContentRule = (recipe, { slug }) =>
  recipe.steps.flatMap((step, index) =>
    HAND_WASHING.test(step.text)
      ? [
          {
            slug,
            path: `steps.${String(index)}.text`,
            message: 'Move hand-washing advice from the steps to a food-safety note',
          },
        ]
      : [],
  );
