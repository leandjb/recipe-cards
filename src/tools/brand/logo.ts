// Pure builder of the horizontal logo lockup: the brand mark, then the name `Casa Icaco` as outlines.
// It receives glyph path data and mark markup, and does no I/O. Numbers are rounded for stable output.
import { palette } from '../../lib/brand/palette.ts';

// Outline path data for one word. The baseline is at y = 0 and glyph tops have negative y.
export interface GlyphRun {
  readonly d: string;
  readonly width: number;
  readonly capHeight: number;
}

export interface LogoInput {
  // Inner markup of the 64 × 64 brand mark, without its own svg element or title.
  readonly mark: string;
  readonly casa: GlyphRun;
  readonly icaco: GlyphRun;
}

const MARK_VIEWBOX = 64;
// Lowest point of the icaco fruit inside the mark, in mark units.
const MARK_BASE_Y = 57;
// Mark height as a multiple of the cap height, so the mark is a little taller than the letters.
const MARK_TO_CAP_RATIO = 1.3;
// Outer margin, the gap between mark and text, and the word gap, all as multiples of the cap height.
const PADDING_TO_CAP_RATIO = 0.12;
const MARK_TEXT_GAP_TO_CAP_RATIO = 0.2;
const WORD_GAP_TO_CAP_RATIO = 0.25;
const DECIMALS = 4;
const BRAND_NAME = 'Casa Icaco';

const round = (value: number): string => String(Number(value.toFixed(DECIMALS)));

// Inner markup of an SVG file: everything between the root svg tags, without the title.
export const markBody = (svg: string): string =>
  svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<\/svg>\s*$/, '')
    .trim();

export const buildLogoSvg = ({ mark, casa, icaco }: LogoInput): string => {
  const cap = Math.max(casa.capHeight, icaco.capHeight);
  const pad = cap * PADDING_TO_CAP_RATIO;
  const markScale = (cap * MARK_TO_CAP_RATIO) / MARK_VIEWBOX;
  const baseline = pad + MARK_BASE_Y * markScale;
  const casaX = pad + MARK_VIEWBOX * markScale + cap * MARK_TEXT_GAP_TO_CAP_RATIO;
  const icacoX = casaX + casa.width + cap * WORD_GAP_TO_CAP_RATIO;
  const width = icacoX + icaco.width + pad;
  const height = pad * 2 + MARK_VIEWBOX * markScale;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${round(width)} ${round(height)}">`,
    `  <title>${BRAND_NAME}</title>`,
    `  <g transform="translate(${round(pad)} ${round(pad)}) scale(${round(markScale)})">${mark}</g>`,
    `  <path d="${casa.d}" fill="${palette.espresso}" transform="translate(${round(casaX)} ${round(baseline)})"/>`,
    `  <path d="${icaco.d}" fill="${palette.icaco}" transform="translate(${round(icacoX)} ${round(baseline)})"/>`,
    '</svg>',
    '',
  ].join('\n');
};
