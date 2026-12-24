// Colombian food lexicon: non-Colombian terms the voice check flags, with their replacements.
// Matching is case-insensitive but accent-sensitive, so `fríjol` passes while `frijol` is flagged.
export interface LexiconEntry {
  readonly pattern: RegExp;
  readonly suggestion: string;
  readonly note?: string;
}

const LETTER_BEFORE = '(?<![\\p{L}\\p{N}])';
const LETTER_AFTER = '(?![\\p{L}\\p{N}])';

// Wraps a pattern source with Unicode-aware whole-word boundaries.
export const wholeWord = (source: string): RegExp =>
  new RegExp(`${LETTER_BEFORE}(?:${source})${LETTER_AFTER}`, 'giu');

export const lexicon: readonly LexiconEntry[] = [
  { pattern: wholeWord('calabacitas?'), suggestion: 'calabacín' },
  { pattern: wholeWord('cacahuates?'), suggestion: 'maní' },
  { pattern: wholeWord('chícharos?|chicharos?'), suggestion: 'arveja' },
  { pattern: wholeWord('ejotes?'), suggestion: 'habichuela' },
  { pattern: wholeWord('elotes?'), suggestion: 'mazorca' },
  { pattern: wholeWord('betabel(?:es)?'), suggestion: 'remolacha' },
  { pattern: wholeWord('jitomates?'), suggestion: 'tomate' },
  { pattern: wholeWord('camotes?'), suggestion: 'batata' },
  { pattern: wholeWord('pimientos? morr(?:ón|on)(?:es)?'), suggestion: 'pimentón' },
  { pattern: wholeWord('frijol(?:es)?'), suggestion: 'fríjol' },
  {
    pattern: wholeWord('bocadillos?(?!\\s+de\\s+guayaba)'),
    suggestion: 'refrigerio',
    note: 'En Colombia, bocadillo es el dulce de guayaba.',
  },
  {
    pattern: wholeWord('(?:plátanos?|platanos?)(?!\\s+(?:verdes?|maduros?|hart(?:ón|on)(?:es)?))'),
    suggestion: 'banano',
    note: 'Plátano verde, maduro o hartón se refiere al plátano de cocinar.',
  },
];
