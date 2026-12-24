// Deterministic snapshot files: sorted keys, two-space indentation and a trailing newline,
// so a re-import of the same source produces the same bytes.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Snapshot } from '../../lib/recipe/snapshot.ts';

const sortKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(sortKeys);
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, child]) => [key, sortKeys(child)]),
    );
  }
  return value;
};

export const serializeSnapshot = (snapshot: Snapshot): string =>
  `${JSON.stringify(sortKeys(snapshot), null, 2)}\n`;

export const snapshotPath = (snapshotsDir: string, slug: string): string =>
  join(snapshotsDir, `${slug}.json`);

export function writeSnapshot(snapshotsDir: string, snapshot: Snapshot): void {
  mkdirSync(snapshotsDir, { recursive: true });
  writeFileSync(snapshotPath(snapshotsDir, snapshot.slug), serializeSnapshot(snapshot));
}
