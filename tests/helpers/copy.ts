// Flattens a nested copy object into [dotted key, text] pairs, so checks can name the entry.
export type CopyEntry = readonly [key: string, text: string];

export function collectCopyEntries(value: unknown, prefix = ''): CopyEntry[] {
  if (typeof value === 'string') {
    return [[prefix, value]];
  }
  if (typeof value === 'function') {
    const fn = value as (...samples: number[]) => string;
    const arity = fn.length;
    return [1, 2, 30, 125].map((sample): CopyEntry => [
      prefix,
      arity > 1 ? fn(sample, sample) : fn(sample),
    ]);
  }
  if (typeof value !== 'object' || value === null) {
    return [];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    collectCopyEntries(child, prefix === '' ? key : `${prefix}.${key}`),
  );
}
