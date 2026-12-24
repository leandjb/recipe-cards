import { findVoiceViolations } from '../../copy/voice.ts';
import { recipeTextFields } from '../text-fields.ts';
import type { ContentRule } from './rule.ts';

// Applies the Casa Icaco voice check to every reader-facing text field.
export const voiceRule: ContentRule = (recipe, { slug }) =>
  recipeTextFields(recipe).flatMap(([path, text]) =>
    findVoiceViolations(text).map((violation) => ({ slug, path, message: violation.message })),
  );
