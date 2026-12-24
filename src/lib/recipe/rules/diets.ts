import { wholeWord } from '../../copy/lexicon.ts';
import { dietKeywords } from '../diet-keywords.ts';
import type { ContentRule } from './rule.ts';

const compiled = dietKeywords.map(({ diet, keywords, exceptions }) => ({
  diet,
  keywords: wholeWord(keywords.join('|')),
  exceptions: exceptions.map((source) => wholeWord(source)),
}));

const stripExceptions = (name: string, exceptions: readonly RegExp[]): string =>
  exceptions.reduce((text, pattern) => text.replace(pattern, ' '), name);

// A diet label is honest only when no ingredient name contradicts it.
export const dietRule: ContentRule = (recipe, { slug }) =>
  compiled
    .filter(({ diet }) => recipe.diets.includes(diet))
    .flatMap(({ diet, keywords, exceptions }) =>
      recipe.ingredients.flatMap((item, index) => {
        keywords.lastIndex = 0;
        return keywords.test(stripExceptions(item.name, exceptions))
          ? [
              {
                slug,
                path: `ingredients.${String(index)}.name`,
                message: `"${item.name}" does not fit the ${diet} label`,
              },
            ]
          : [];
      }),
    );
