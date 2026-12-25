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

const color: ColorTokens = {
  page: palette.harina,
  surface: palette.lino,
  text: palette.espresso,
  textMuted: palette.nuez,
  accent: palette.icaco,
  onAccent: '#FFFFFF',
  border: '#857463',
  focus: palette.espresso,
  rating: GOLD,
  rule: '#C8B9A6',
  note: {
    important: { background: '#FBE7B8', border: GOLD },
    'grandma-secret': { background: '#E4EBD9', border: palette.hoja },
    substitution: { background: '#E1EAF2', border: '#3B6687' },
    'food-safety': { background: '#F7E0DA', border: '#A2402C' },
    storage: { background: '#E7E9EC', border: '#556574' },
  },
};

interface NoteColors {
  readonly background: string;
  readonly border: string;
}

// The shape every theme's colors must have. TypeScript rejects a theme that misses a role.
export interface ColorTokens {
  readonly page: string;
  readonly surface: string;
  readonly text: string;
  readonly textMuted: string;
  readonly accent: string;
  readonly onAccent: string;
  readonly border: string;
  readonly focus: string;
  readonly rating: string;
  readonly rule: string;
  readonly note: {
    readonly important: NoteColors;
    readonly 'grandma-secret': NoteColors;
    readonly substitution: NoteColors;
    readonly 'food-safety': NoteColors;
    readonly storage: NoteColors;
  };
}

// The single source of visual decisions. `toCssVariables()` emits it as custom properties;
// tests assert every accessibility guarantee on these values.
export const tokens = deepFreeze({
  color,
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
  radius: { control: '0.5rem', media: '0.75rem', pill: '999rem' },
  size: {
    touchMin: '3rem',
    siteBar: '4.5rem',
    logo: '2.75rem',
    controlPrimary: '3.5rem',
    checkboxBox: '2rem',
    focusWidth: '3px',
    focusOffset: '2px',
    borderWidth: '2px',
    ruleWidth: '1px',
    lowerThirdBand: '0.5rem',
  },
  motion: { duration: '150ms' },
});

// Color-only overrides of `tokens`. Each theme is selected with the `theme` prop of `BaseLayout`.
export const themes = deepFreeze({
  'solarized-light': {
    color: {
      page: '#FDF6E3',
      surface: '#EEE8D5',
      text: '#073642',
      textMuted: '#36474D',
      accent: '#86300A',
      onAccent: '#FDF6E3',
      border: '#586E75',
      focus: '#073642',
      rating: '#8A6A00',
      rule: '#93A1A1',
      note: {
        important: { background: '#F7EBC6', border: '#8A6A00' },
        'grandma-secret': { background: '#ECEFD0', border: '#5F6E00' },
        substitution: { background: '#E0ECF4', border: '#1F6FA8' },
        'food-safety': { background: '#F9E1DA', border: '#B02A27' },
        storage: { background: '#DCEFEA', border: '#1D746C' },
      },
    } satisfies ColorTokens,
  },
});

export type ThemeName = keyof typeof themes;

export type Tokens = typeof tokens;

// Phones held sideways. Media queries cannot read custom properties, so styles use this string.
export const compactHeight = '(orientation: landscape) and (max-height: 500px)';
