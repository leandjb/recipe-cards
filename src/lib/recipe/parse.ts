// Pure parsers for source values: ISO 8601 durations from schema.org and gram amounts from nutrition.
const ISO_MINUTES = /^PT(?:(\d+)H)?(?:(\d+)M)?$/u;
const GRAMS = /^(\d+(?:\.\d+)?)\s*(?:gramos|g)$/u;

// Converts a duration such as PT1H15M to minutes. Throws for anything else.
export function parseIsoDuration(value: string): number {
  const match = ISO_MINUTES.exec(value);
  if (match === null || (match[1] === undefined && match[2] === undefined)) {
    throw new Error(`Invalid ISO 8601 duration: ${value}`);
  }
  return Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
}

// Reads a gram amount such as `10 gramos` or `4g`. Returns null when the value is missing.
export function parseGrams(value: string | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const match = GRAMS.exec(value.trim());
  return match === null ? null : Number(match[1]);
}

// One amount of a Spanish duration; a range such as `20 a 30` keeps its lower bound.
const SPANISH_DURATION_PART = /(\d+)(?:\s*a\s*\d+)?\s*(horas?|minutos?)/giu;

// Converts a duration written in Spanish, such as `1 hora y 15 minutos`, to minutes.
export function parseSpanishDuration(value: string): number {
  const parts = [...value.matchAll(SPANISH_DURATION_PART)];
  if (parts.length === 0) {
    throw new Error(`Invalid Spanish duration: ${value}`);
  }
  return parts.reduce(
    (total, [, amount, unit]) =>
      total + Number(amount) * (unit?.toLowerCase().startsWith('hora') === true ? 60 : 1),
    0,
  );
}

// Reads the first positive count of a yield such as `7 porciones` or `6 servings`.
export function parseServings(value: string): number {
  const count = Number(/\d+/u.exec(value)?.[0] ?? 0);
  if (count <= 0) {
    throw new Error(`Invalid servings: ${value}`);
  }
  return count;
}
