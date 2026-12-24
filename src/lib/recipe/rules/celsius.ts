import { recipeTextFields } from '../text-fields.ts';
import type { ContentRule } from './rule.ts';

// Degree sign or masculine ordinal followed by F, or the spelled-out unit.
const FAHRENHEIT = /[\u00b0\u00ba]\s*F(?![\p{L}])|grados\s+fahrenheit/iu;

export const celsiusRule: ContentRule = (recipe, { slug }) =>
  recipeTextFields(recipe)
    .filter(([, text]) => FAHRENHEIT.test(text))
    .map(([path]) => ({
      slug,
      path,
      message: 'Write temperatures in degrees Celsius, not Fahrenheit',
    }));
