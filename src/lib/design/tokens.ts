import { palette } from '../brand/palette.ts';

type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };

const deepFreeze = <T extends object>(value: T): DeepReadonly<T> => {
  for (const child of Object.values(value)) {
    if (typeof child === 'object' && child !== null) {
      deepFreeze(child as object);
    }
  }
  return Object.freeze(value);
};

// Warm gold shared by the rating stars and the `important` note border.
const GOLD = '#9A6510';

// The single source of visual decisions. `toCssVariables()` emits it as custom properties;
// tests assert every accessibility guarantee on these values.
export const tokens = deepFreeze({
  color: {
    page: palette.harina,
    surface: palette.lino,
    text: palette.espresso,
    textMuted: palette.nuez,
    accent: palette.icaco,
    onAccent: '#FFFFFF',
    border: '#857463',
    focus: palette.espresso,
    rating: GOLD,
    note: {
      important: { background: '#FBE7B8', border: GOLD },
      'grandma-secret': { background: '#E4EBD9', border: palette.hoja },
      substitution: { background: '#E1EAF2', border: '#3B6687' },
      'food-safety': { background: '#F7E0DA', border: '#A2402C' },
      storage: { background: '#E7E9EC', border: '#556574' },
    },
  },
  font: {
    display: "'Fraunces Variable', Georgia, serif",
    body: "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif",
    size: {
      small: '1.125rem',
      '0': '1.25rem',
      '1': '1.5625rem',
      '2': '1.953rem',
      '3': 'clamp(1.953rem, 1.6rem + 1.6vw, 2.441rem)',
      '4': 'clamp(2.441rem, 1.9rem + 2.4vw, 3.052rem)',
    },
    lineHeight: { body: '1.6', heading: '1.15' },
    weight: { regular: '400', bold: '700', display: '600' },
    measure: '65ch',
  },
  space: {
    '2xs': '0.25rem',
    xs: '0.5rem',
    s: '0.75rem',
    m: '1rem',
    l: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
  },
  radius: { control: '0.25rem', media: '0.5rem' },
  size: {
    touchMin: '3rem',
    controlPrimary: '3.5rem',
    checkboxBox: '2rem',
    focusWidth: '3px',
    focusOffset: '2px',
    borderWidth: '2px',
    lowerThirdBand: '0.5rem',
  },
  motion: { duration: '150ms' },
});

export type Tokens = typeof tokens;

// Phones held sideways. Media queries cannot read custom properties, so styles use this string.
export const compactHeight = '(orientation: landscape) and (max-height: 500px)';
