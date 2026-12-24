import { readTrackedTextFiles } from './repository';
import { scannedStyleLines } from './raw-values';
import { violationsPerLine, type LineViolation } from './violation';

const SHADOW = /(?:box|text)-shadow\s*:\s*([^;}"]+)/g;
const SCALE_TRANSFORM = /transform\s*:[^;}"]*\bscale(?:[XYZ]|3d)?\(/;
const INTERACTIVE_SELECTOR = /:(?:hover|focus|focus-within|focus-visible)\b/;

const shadowProblem = (line: string): string | undefined => {
  const shadow = [...line.matchAll(SHADOW)].find((match) => (match[1] ?? '').trim() !== 'none');
  return shadow === undefined
    ? undefined
    : `shadow "${(shadow[1] ?? '').trim()}"; depth comes from space, rules and color fields`;
};

// The text before the last `{` on each line, carried forward through the rule body.
const ruleSelectors = (lines: readonly string[]): string[] => {
  let selector = '';
  return lines.map((line) => {
    const open = line.lastIndexOf('{');
    if (open !== -1) {
      selector = line.slice(0, open);
    }
    return selector;
  });
};

export const checkFlatDepth = (file: string, content: string): LineViolation[] => {
  if (!file.startsWith('src/')) {
    return [];
  }
  const lines = scannedStyleLines(file, content);
  const selectors = ruleSelectors(lines);
  const scaling = lines.flatMap((line, index) =>
    SCALE_TRANSFORM.test(line) && INTERACTIVE_SELECTOR.test(selectors[index] ?? '')
      ? [
          {
            file,
            line: index + 1,
            message: 'scale on hover or focus; thicken a rule or change a color instead',
          },
        ]
      : [],
  );
  return [...violationsPerLine(file, lines, shadowProblem), ...scaling].sort(
    (a, b) => a.line - b.line,
  );
};

export const checkRepositoryFlatDepth = (root: string): LineViolation[] =>
  readTrackedTextFiles(root, 'src/').flatMap(({ file, content }) => checkFlatDepth(file, content));
