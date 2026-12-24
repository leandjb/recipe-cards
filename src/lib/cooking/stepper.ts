export interface Stepper {
  readonly index: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  readonly go: (index: number) => Stepper;
  readonly next: () => Stepper;
  readonly previous: () => Stepper;
}

const clampIndex = (index: number, total: number): number =>
  Math.min(Math.max(index, 0), Math.max(total - 1, 0));

export const createStepper = (total: number, initialIndex = 0): Stepper => {
  const index = clampIndex(initialIndex, total);

  return {
    index,
    isFirst: index === 0,
    isLast: index === Math.max(total - 1, 0),
    go: (nextIndex: number) => createStepper(total, nextIndex),
    next: () => createStepper(total, index + 1),
    previous: () => createStepper(total, index - 1),
  };
};

export const parseStepFragment = (hash: string, total: number): number => {
  const match = /^#paso-(\d+)$/.exec(hash);
  if (match?.[1] === undefined) {
    return 0;
  }

  const index = Number(match[1]) - 1;
  if (!Number.isInteger(index) || index < 0 || index >= total) {
    return 0;
  }

  return index;
};

export const toStepFragment = (index: number): string => `#paso-${String(index + 1)}`;
