import { describe, it, expect } from 'vitest';
import DifficultyRating from '../../../src/components/ui/DifficultyRating.astro';
import { tagsOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

// Accented words are written as unicode escapes so this file stays ASCII.
const LEVELS = [
  [1, 'Muy f\u00e1cil', 'Dificultad: 1 de 5, muy f\u00e1cil'],
  [2, 'F\u00e1cil', 'Dificultad: 2 de 5, f\u00e1cil'],
  [3, 'Media', 'Dificultad: 3 de 5, media'],
  [4, 'Dif\u00edcil', 'Dificultad: 4 de 5, dif\u00edcil'],
  [5, 'Muy dif\u00edcil', 'Dificultad: 5 de 5, muy dif\u00edcil'],
] as const;

const render = (level: number): Promise<string> =>
  renderComponent(DifficultyRating, { props: { level } });

const visuallyHiddenText = (html: string): string | undefined =>
  /<span class="visually-hidden"[^>]*>([^<]*)<\/span>/.exec(html)?.[1];

describe('DifficultyRating', () => {
  it.each(LEVELS)(
    'renders level %s with filled stars, the word and the accessible sentence',
    async (level, word, sentence) => {
      // Arrange
      const expectedFilled = level;

      // Act
      const html = await render(level);

      // Assert
      const stars = tagsOf(html, 'svg');
      const filled = stars.filter((star) => star['class']?.includes('rating__star--filled'));
      expect(stars).toHaveLength(5);
      expect(filled).toHaveLength(expectedFilled);
      expect(stars.every((star) => star['aria-hidden'] === 'true')).toBe(true);
      expect(html).toContain(`>${word}<`);
      expect(visuallyHiddenText(html)).toBe(sentence);
    },
  );

  it.each([0, 6])('fails at build time for level %s', async (level) => {
    // Arrange
    const outOfRange = level;

    // Act
    const rendering = render(outOfRange);

    // Assert
    await expect(rendering).rejects.toThrow(String(outOfRange));
  });
});
