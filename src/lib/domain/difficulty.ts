// Difficulty levels from 1 (easiest) to 5 (hardest). Spanish words live in the copy module.
export const difficultyLevels = Object.freeze([1, 2, 3, 4, 5] as const);

export const difficultyUrlSlugs = Object.freeze(['1', '2', '3', '4', '5'] as const);

export type DifficultyLevel = (typeof difficultyLevels)[number];

const LABEL_KEYS = Object.freeze({
  1: 'very-easy',
  2: 'easy',
  3: 'medium',
  4: 'hard',
  5: 'very-hard',
} as const);

export type DifficultyLabelKey = (typeof LABEL_KEYS)[DifficultyLevel];

export const isDifficultyLevel = (value: unknown): value is DifficultyLevel =>
  difficultyLevels.includes(value as DifficultyLevel);

// Key of the level word in the copy module. Throws for values outside 1-5, so bad content
// fails the build instead of rendering a wrong rating.
export function difficultyLabelKey(level: number): DifficultyLabelKey {
  if (!isDifficultyLevel(level)) {
    throw new Error(`Invalid difficulty level ${String(level)}: expected an integer from 1 to 5`);
  }
  return LABEL_KEYS[level];
}
