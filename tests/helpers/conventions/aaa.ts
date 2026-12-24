import ts from 'typescript';

export interface AaaViolation {
  readonly file: string;
  readonly line: number;
  readonly test: string;
  readonly message: string;
}

type Marker = 'Arrange' | 'Act' | 'Assert' | 'Act & Assert';

const MARKERS: readonly Marker[] = ['Arrange', 'Act', 'Assert', 'Act & Assert'];
const SEQUENCE_SEPARATE: readonly Marker[] = ['Arrange', 'Act', 'Assert'];
const SEQUENCE_COMBINED: readonly Marker[] = ['Arrange', 'Act & Assert'];

interface FoundMarker {
  readonly name: Marker;
  readonly index: number;
}

const testCallback = (
  node: ts.CallExpression,
): ts.ArrowFunction | ts.FunctionExpression | undefined => {
  if (!ts.isIdentifier(node.expression)) {
    return undefined;
  }
  if (node.expression.text !== 'it' && node.expression.text !== 'test') {
    return undefined;
  }
  const callback = node.arguments[1];
  if (
    callback !== undefined &&
    (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback))
  ) {
    return callback;
  }
  return undefined;
};

const testName = (call: ts.CallExpression): string => {
  const first = call.arguments[0];
  if (
    first !== undefined &&
    (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first))
  ) {
    return first.text;
  }
  return '<unnamed>';
};

// Comments are read from the AST trivia rather than a context-free scanner, so template
// literals that contain backticks or "${...}" cannot swallow the comments that follow them.
const commentsIn = (sourceFile: ts.SourceFile, body: ts.Node): string[] => {
  const text = sourceFile.text;
  const bodyStart = body.getStart(sourceFile);
  const found = new Map<number, string>();

  const collect = (position: number): void => {
    for (const range of ts.getLeadingCommentRanges(text, position) ?? []) {
      const inside = range.pos > bodyStart && range.end <= body.end;
      if (inside && range.kind === ts.SyntaxKind.SingleLineCommentTrivia) {
        found.set(range.pos, text.slice(range.pos, range.end));
      }
    }
  };

  collect(bodyStart + 1);
  const visit = (node: ts.Node): void => {
    collect(node.getFullStart());
    collect(node.end);
    ts.forEachChild(node, visit);
  };
  visit(body);

  return [...found.entries()].sort(([a], [b]) => a - b).map(([, comment]) => comment);
};

const markersIn = (sourceFile: ts.SourceFile, body: ts.Node): FoundMarker[] => {
  const found: FoundMarker[] = [];
  for (const comment of commentsIn(sourceFile, body)) {
    const label = comment.replace(/^\/\/\s*/, '').trim();
    const name = MARKERS.find((marker) => marker === label);
    if (name !== undefined) {
      found.push({ name, index: found.length });
    }
  }
  return found;
};

const firstIndexOf = (markers: readonly FoundMarker[], name: Marker): number | undefined =>
  markers.find((marker) => marker.name === name)?.index;

const problemsIn = (markers: readonly FoundMarker[]): string[] => {
  const sequence =
    firstIndexOf(markers, 'Act & Assert') === undefined ? SEQUENCE_SEPARATE : SEQUENCE_COMBINED;
  const problems: string[] = [];

  for (const name of sequence) {
    if (firstIndexOf(markers, name) === undefined) {
      problems.push(`missing // ${name} marker`);
    }
  }

  const present = sequence.filter((name) => firstIndexOf(markers, name) !== undefined);
  for (let i = 1; i < present.length; i += 1) {
    const previous = present[i - 1];
    const current = present[i];
    if (previous === undefined || current === undefined) {
      continue;
    }
    if ((firstIndexOf(markers, current) ?? -1) < (firstIndexOf(markers, previous) ?? -1)) {
      problems.push(`// ${current} must come after // ${previous}`);
    }
  }
  return problems;
};

export function checkAaa(fileName: string, sourceText: string): AaaViolation[] {
  const sourceFile = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const violations: AaaViolation[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const callback = testCallback(node);
      if (callback !== undefined) {
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
        const markers = markersIn(sourceFile, callback.body);
        for (const message of problemsIn(markers)) {
          violations.push({ file: fileName, line, test: testName(node), message });
        }
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return violations;
}
