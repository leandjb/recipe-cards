import { readTrackedTextFiles } from './repository';
import { violationsPerLine, type LineViolation } from './violation';

const EXEMPT = ['src/lib/design/tokens.ts', 'src/lib/brand/palette.ts'];
const EXEMPT_PREFIXES = ['src/assets/'];
const SCANNED_TS_PREFIXES = ['src/components/', 'src/client/'];

const RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsl)\(/;
const FONT_SIZE = /font-size\s*:\s*([^;}"]+)/g;
const TOKEN_REFERENCE = /^var\(--[\w-]+\)$/;
const CALC_OVER_TOKENS = /^calc\((?:\s*(?:var\(--[\w-]+\)|\d*\.?\d+|[-+*/()]))+\s*\)$/;
const STYLE_ATTRIBUTE = /\bstyle\s*=\s*"([^"]*)"/g;

const isTokenFontSize = (value: string): boolean => {
  const trimmed = value.trim();
  return trimmed === 'inherit' || TOKEN_REFERENCE.test(trimmed) || CALC_OVER_TOKENS.test(trimmed);
};

const problemIn = (text: string): string | undefined => {
  const color = RAW_COLOR.exec(text);
  if (color !== null) {
    return `raw color "${color[0]}"; use a color token`;
  }
  const size = [...text.matchAll(FONT_SIZE)].find((match) => !isTokenFontSize(match[1] ?? ''));
  return size === undefined
    ? undefined
    : `raw font size "${(size[1] ?? '').trim()}"; use a font-size token`;
};

// Keeps the text of `<style>` blocks and `style` attributes; blanks the rest, keeping lines.
const astroStyleLines = (content: string): string[] => {
  let insideStyle = false;
  return content.split('\n').map((line) => {
    if (insideStyle) {
      insideStyle = !line.includes('</style>');
      return line;
    }
    if (/<style\b/.test(line)) {
      insideStyle = !line.includes('</style>');
      return line;
    }
    return [...line.matchAll(STYLE_ATTRIBUTE)].map((match) => match[1] ?? '').join(' ');
  });
};

export const scannedStyleLines = (file: string, content: string): string[] => {
  if (EXEMPT.includes(file) || EXEMPT_PREFIXES.some((prefix) => file.startsWith(prefix))) {
    return [];
  }
  if (file.endsWith('.css')) {
    return content.split('\n');
  }
  if (file.endsWith('.astro')) {
    return astroStyleLines(content);
  }
  if (file.endsWith('.ts') && SCANNED_TS_PREFIXES.some((prefix) => file.startsWith(prefix))) {
    return content.split('\n');
  }
  return [];
};

export const checkRawValues = (file: string, content: string): LineViolation[] =>
  file.startsWith('src/')
    ? violationsPerLine(file, scannedStyleLines(file, content), problemIn)
    : [];

export const checkRepositoryRawValues = (root: string): LineViolation[] =>
  readTrackedTextFiles(root, 'src/').flatMap(({ file, content }) => checkRawValues(file, content));
