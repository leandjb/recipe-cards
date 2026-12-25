import { recipeTextFields } from '../text-fields.ts';
import type { ContentRule } from './rule.ts';

// Appliances whose use is both a cooking method and a phrase in the text. Stove, oven and grill
// are left out because their words ("fuego", "horno", "parrilla") appear in unrelated phrases.
const APPLIANCES = [
  { method: 'air-fried', pattern: /freidora de aire/i },
  { method: 'microwaved', pattern: /microondas/i },
  { method: 'pressure-cooked', pattern: /olla a presi[o\u00f3]n/i },
] as const;

const FIX = 'add the method or alternative, or move the remark to a note';

export const appliancesRule: ContentRule = (recipe, { slug }) => {
  const alternatives = recipe.alternatives ?? [];
  const methods = new Set<string>([
    ...recipe.methods,
    ...alternatives.map((alternative) => alternative.method),
  ]);
  const allTexts = recipeTextFields(recipe);
  const instructionTexts = allTexts.filter(
    ([path]) => /^steps\.\d+\.text$/.test(path) || /^alternatives\.\d+\.text$/.test(path),
  );
  const issues = [];

  for (const { method, pattern } of APPLIANCES) {
    if (!methods.has(method)) {
      for (const [path, text] of instructionTexts) {
        if (pattern.test(text)) {
          issues.push({
            slug,
            path,
            message: `The text mentions an appliance for "${method}" but the recipe has no such method: ${FIX}`,
          });
        }
      }
      continue;
    }

    if (allTexts.some(([, text]) => pattern.test(text))) {
      continue;
    }
    const methodIndex = recipe.methods.indexOf(method);
    const alternativeIndex = alternatives.findIndex((alternative) => alternative.method === method);
    issues.push({
      slug,
      path:
        methodIndex >= 0
          ? `methods.${String(methodIndex)}`
          : `alternatives.${String(alternativeIndex)}.method`,
      message: `The method "${method}" is listed but no text mentions its appliance`,
    });
  }

  return issues;
};
