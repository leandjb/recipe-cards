import { lexicon, wholeWord } from './lexicon.ts';

// Machine-checkable rules of the Casa Icaco voice: formal `usted`, Colombian lexicon,
// no generic tropes and short sentences.
export type VoiceRule = 'informal-address' | 'lexicon' | 'trope' | 'sentence-length';

export interface VoiceViolation {
  readonly rule: VoiceRule;
  readonly match: string;
  readonly message: string;
  readonly suggestion?: string;
  readonly wordCount?: number;
}

export const MAX_SENTENCE_WORDS = 25;

const INFORMAL_MARKERS = wholeWord(
  [
    'tú',
    'tu',
    'tus',
    'ti',
    'contigo',
    'te',
    'tienes',
    'puedes',
    'quieres',
    'debes',
    'necesitas',
    'sabes',
    'estás',
    'eres',
    'vas',
    'haces',
  ].join('|'),
);

// The deny-list names the tropes it bans, so the detector rule is silenced on this line only.
const TROPES = wholeWord(['ups', 'oops', 'algo salió mal', 'wow', 'increíbles?'].join('|')); // unslop-anything-ignore oops-error

// A sentence ends at `.`, `?`, `!` or `;` followed by whitespace or the end of the text,
// so decimal quantities such as `1.5` stay in one sentence.
const SENTENCE_END = /[.?!;]+(?=\s|$)/u;
const WORD = /[\p{L}\p{N}]/u;

const matchesOf = (text: string, pattern: RegExp): string[] =>
  [...text.matchAll(pattern)].map((match) => match[0]);

const informalAddress = (text: string): VoiceViolation[] =>
  matchesOf(text, INFORMAL_MARKERS).map((match) => ({
    rule: 'informal-address',
    match,
    message: `"${match}" trata al lector de tú; use usted`,
  }));

const lexiconTerms = (text: string): VoiceViolation[] =>
  lexicon.flatMap(({ pattern, suggestion, note }) =>
    matchesOf(text, pattern).map((match) => ({
      rule: 'lexicon' as const,
      match,
      suggestion,
      message: `"${match}" no es el término colombiano; use "${suggestion}"${note === undefined ? '' : `. ${note}`}`,
    })),
  );

const tropes = (text: string): VoiceViolation[] =>
  matchesOf(text, TROPES).map((match) => ({
    rule: 'trope',
    match,
    message: `"${match}" es una frase genérica; diga qué pasó y qué hacer`,
  }));

const sentenceLength = (text: string): VoiceViolation[] =>
  text.split(SENTENCE_END).flatMap((sentence) => {
    const wordCount = sentence.split(/\s+/).filter((token) => WORD.test(token)).length;
    return wordCount > MAX_SENTENCE_WORDS
      ? [
          {
            rule: 'sentence-length' as const,
            match: sentence.trim(),
            wordCount,
            message: `La oración tiene ${String(wordCount)} palabras; el máximo es ${String(MAX_SENTENCE_WORDS)}`,
          },
        ]
      : [];
  });

export function findVoiceViolations(text: string): VoiceViolation[] {
  return [
    ...informalAddress(text),
    ...lexiconTerms(text),
    ...tropes(text),
    ...sentenceLength(text),
  ];
}
