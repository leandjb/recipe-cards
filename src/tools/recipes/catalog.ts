// Catalog checks: every snapshot has a recipe folder and back, and every published photo is
// the exact file the importer stored, within the JPEG constraints.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readJpegInfo } from '../../lib/image/jpeg.ts';
import { MAX_PHOTO_BYTES, PHOTO_HEIGHT, PHOTO_WIDTH } from '../../lib/image/normalize.ts';
import type { Issue } from '../../lib/recipe/validate.ts';
import { sha256Of } from '../importer/photo.ts';
import { listRecipeSlugs, readSnapshot } from './check-recipes.ts';

export interface CatalogDirs {
  readonly recipesDir: string;
  readonly snapshotsDir: string;
}

export const listSnapshotSlugs = (snapshotsDir: string): string[] =>
  existsSync(snapshotsDir)
    ? readdirSync(snapshotsDir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => file.slice(0, -'.json'.length))
        .sort()
    : [];

export function findCatalogGaps({ recipesDir, snapshotsDir }: CatalogDirs): {
  missing: string[];
  orphans: string[];
} {
  const snapshots = new Set(listSnapshotSlugs(snapshotsDir));
  const recipes = new Set(listRecipeSlugs(recipesDir));
  return {
    missing: [...snapshots].filter((slug) => !recipes.has(slug)),
    orphans: [...recipes].filter((slug) => !snapshots.has(slug)),
  };
}

export function checkPhotoIntegrity(
  slug: string,
  { recipesDir, snapshotsDir }: CatalogDirs,
): Issue[] {
  const issue = (message: string): Issue => ({ slug, path: 'photo.file', message });
  const photo = join(recipesDir, slug, 'photo.jpg');
  const snapshot = readSnapshot(snapshotsDir, slug);
  if (snapshot === null) {
    return [issue('No snapshot records the photo hash')];
  }
  if (!existsSync(photo)) {
    return [issue('photo.jpg is missing; re-run the importer')];
  }
  if (sha256Of(photo) !== snapshot.photoSha256) {
    return [
      issue(
        'photo.jpg does not match the recorded hash; re-run the importer instead of editing it',
      ),
    ];
  }
  const info = readJpegInfo(readFileSync(photo));
  return [
    ...(info.width === PHOTO_WIDTH && info.height === PHOTO_HEIGHT
      ? []
      : [
          issue(
            `photo.jpg is ${String(info.width)} x ${String(info.height)}, not ${String(PHOTO_WIDTH)} x ${String(PHOTO_HEIGHT)}`,
          ),
        ]),
    ...(info.progressive ? [] : [issue('photo.jpg is not progressive')]),
    ...(info.hasApp1 || info.hasApp13 ? [issue('photo.jpg carries metadata segments')] : []),
    ...(statSync(photo).size <= MAX_PHOTO_BYTES
      ? []
      : [issue(`photo.jpg exceeds ${String(MAX_PHOTO_BYTES)} bytes`)]),
  ];
}
