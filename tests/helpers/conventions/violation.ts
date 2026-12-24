export interface ConventionViolation {
  readonly file: string;
  readonly message: string;
}

export interface LineViolation {
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

// One violation per line that matches the predicate. Lines are numbered from 1.
export const violationsPerLine = (
  file: string,
  lines: readonly string[],
  messageFor: (line: string) => string | undefined,
): LineViolation[] =>
  lines.flatMap((line, index) => {
    const message = messageFor(line);
    return message === undefined ? [] : [{ file, line: index + 1, message }];
  });
