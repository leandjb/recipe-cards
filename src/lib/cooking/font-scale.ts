export const FONT_SCALE_LEVELS = [1, 1.25, 1.5, 1.75, 2] as const;

export type FontScaleLevel = (typeof FONT_SCALE_LEVELS)[number];

export const canIncrease = (level: number): boolean => level < FONT_SCALE_LEVELS[4];

export const canDecrease = (level: number): boolean => level > FONT_SCALE_LEVELS[0];

export const increase = (level: number): FontScaleLevel => {
  const index = FONT_SCALE_LEVELS.indexOf(level as FontScaleLevel);
  if (index === -1) {
    return FONT_SCALE_LEVELS[0];
  }

  return (
    FONT_SCALE_LEVELS[Math.min(index + 1, FONT_SCALE_LEVELS.length - 1)] ?? FONT_SCALE_LEVELS[0]
  );
};

export const decrease = (level: number): FontScaleLevel => {
  const index = FONT_SCALE_LEVELS.indexOf(level as FontScaleLevel);
  if (index === -1) {
    return FONT_SCALE_LEVELS[0];
  }

  return FONT_SCALE_LEVELS[Math.max(index - 1, 0)] ?? FONT_SCALE_LEVELS[0];
};

export const parseStoredLevel = (value: string | null | undefined): FontScaleLevel => {
  if (value === null || value === undefined) {
    return FONT_SCALE_LEVELS[0];
  }

  const level = Number(value);
  return FONT_SCALE_LEVELS.find((candidate) => candidate === level) ?? FONT_SCALE_LEVELS[0];
};

export const toPercent = (level: FontScaleLevel): number => level * 100;
