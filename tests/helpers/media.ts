// Evaluates a simple media condition (`(feature: value)` terms joined by `and`) against a
// viewport, so tests can check breakpoints without a browser.
export interface ViewportSize {
  readonly width: number;
  readonly height: number;
}

const TERM = /^\(\s*([a-z-]+)\s*:\s*([a-z0-9.]+)\s*\)$/;

const pixels = (value: string): number => {
  if (!value.endsWith('px')) {
    throw new Error(`Unsupported media value "${value}": expected pixels`);
  }
  return Number.parseFloat(value);
};

const matchesTerm = (term: string, { width, height }: ViewportSize): boolean => {
  const match = TERM.exec(term.trim());
  if (match === null) {
    throw new Error(`Unsupported media term "${term}"`);
  }
  const [, feature = '', value = ''] = match;
  switch (feature) {
    case 'orientation':
      return value === (width > height ? 'landscape' : 'portrait');
    case 'max-height':
      return height <= pixels(value);
    case 'min-height':
      return height >= pixels(value);
    case 'max-width':
      return width <= pixels(value);
    case 'min-width':
      return width >= pixels(value);
    default:
      throw new Error(`Unsupported media feature "${feature}"`);
  }
};

export const matchesMedia = (condition: string, viewport: ViewportSize): boolean =>
  condition.split(/\s+and\s+/).every((term) => matchesTerm(term, viewport));
