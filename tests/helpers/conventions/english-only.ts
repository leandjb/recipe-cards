import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { listTrackedFiles } from './repository';

export interface EnglishViolation {
  readonly file: string;
  readonly line: number;
  readonly text: string;
}

// Spanish-specific letters in both cases, written as escapes so this file stays ASCII.
const SPANISH_LETTERS =
  /[\u00e1\u00e9\u00ed\u00f3\u00fa\u00fc\u00f1\u00c1\u00c9\u00cd\u00d3\u00da\u00dc\u00d1\u00bf\u00a1]/;

const EXEMPT_PREFIXES = [
  'src/content/',
  'src/lib/copy/',
  'data/',
  'tests/fixtures/',
  '.agents/skills/unslop-anything/',
];

const FENCE = /^\s*(```|~~~)/;
const INLINE_CODE = /`[^`]*`/g;

export const isExempt = (filePath: string): boolean =>
  EXEMPT_PREFIXES.some((prefix) => filePath.startsWith(prefix));

// Blanks fenced code blocks but keeps every line, so reported line numbers stay correct.
const withoutFencedCode = (lines: readonly string[]): string[] => {
  let insideFence = false;
  return lines.map((line) => {
    if (FENCE.test(line)) {
      insideFence = !insideFence;
      return '';
    }
    return insideFence ? '' : line;
  });
};

const withoutInlineCode = (line: string): string =>
  line.replace(INLINE_CODE, (code) => ' '.repeat(code.length));

export function checkEnglishOnly(filePath: string, content: string): EnglishViolation[] {
  if (isExempt(filePath)) {
    return [];
  }

  const originalLines = content.split('\n');
  const scannedLines = filePath.endsWith('.md')
    ? withoutFencedCode(originalLines).map(withoutInlineCode)
    : originalLines;

  return scannedLines.flatMap((scanned, index) =>
    SPANISH_LETTERS.test(scanned)
      ? [{ file: filePath, line: index + 1, text: (originalLines[index] ?? '').trim() }]
      : [],
  );
}

export const checkRepositoryEnglishOnly = (root: string): EnglishViolation[] =>
  listTrackedFiles(root).flatMap((file) => {
    const absolute = join(root, file);
    if (!existsSync(absolute)) {
      return [];
    }
    const bytes = readFileSync(absolute);
    if (bytes.includes(0)) {
      return [];
    }
    return checkEnglishOnly(file, bytes.toString('utf8'));
  });
