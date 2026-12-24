// Brand palette primitives. Semantic color roles are built on top of these values.
export const palette = Object.freeze({
  icaco: '#7D3350',
  harina: '#FAF6EF',
  lino: '#F1E9DC',
  espresso: '#2B231D',
  nuez: '#54483F',
  hoja: '#4E6535',
} as const);

export type PaletteName = keyof typeof palette;
