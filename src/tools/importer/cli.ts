// Imports MedlinePlus recipes: `pnpm import:medlineplus [--slug <slug>] [--refresh]`.
// Reads the category pages, then each recipe page, then its share image, and writes a
// snapshot, a normalized photo and a scaffold. Existing snapshots are never re-downloaded
// unless --refresh is given. Prints a summary and exits 1 if any recipe failed.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import type { Snapshot } from '../../lib/recipe/snapshot.ts';
import {
  DEFAULT_RECIPES_DIR,
  DEFAULT_SNAPSHOTS_DIR,
  readSnapshot,
} from '../recipes/check-recipes.ts';
import { buildCategoryMap, CATEGORY_SLUGS, type CategoryEntry, RECIPES_URL } from './categories.ts';
import {
  createPoliteFetcher,
  type FetcherDependencies,
  type PoliteFetcher,
  sleep,
} from './http.ts';
import { normalizePhoto } from './photo.ts';
import { parseRecipePage } from './recipe-page.ts';
import { writeScaffold } from './scaffold.ts';
import { snapshotPath, writeSnapshot } from './snapshot.ts';

export const MEDLINEPLUS_ORIGIN = 'https://medlineplus.gov';
// The category map is cached beside the snapshot folder, so a re-run needs no request.
export const CATEGORIES_FILE = 'medlineplus-categories.json';

export interface ImportRun {
  readonly args: readonly string[];
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly deps: FetcherDependencies;
  readonly log: (line: string) => void;
}

interface ImportContext {
  readonly fetcher: PoliteFetcher;
  readonly baseUrl: string;
  readonly snapshotsDir: string;
  readonly recipesDir: string;
  readonly retrievedAt: string;
}

// Requests go to the base URL; stored URLs keep the canonical MedlinePlus origin.
const toRequestUrl = (url: string, baseUrl: string): string =>
  url.startsWith(MEDLINEPLUS_ORIGIN) ? `${baseUrl}${url.slice(MEDLINEPLUS_ORIGIN.length)}` : url;

const fetchText = async (context: ImportContext, url: string): Promise<string> =>
  (await context.fetcher(toRequestUrl(url, context.baseUrl))).text();

async function loadCategories(
  context: ImportContext,
  refresh: boolean,
): Promise<Map<string, CategoryEntry>> {
  const file = join(dirname(context.snapshotsDir), CATEGORIES_FILE);
  if (!refresh && existsSync(file)) {
    return new Map(
      Object.entries(JSON.parse(readFileSync(file, 'utf8')) as Record<string, CategoryEntry>),
    );
  }
  const pages = new Map<string, string>();
  for (const category of CATEGORY_SLUGS) {
    pages.set(category, await fetchText(context, `${RECIPES_URL}${category}/`));
  }
  const map = buildCategoryMap(pages);
  const sorted = Object.fromEntries([...map.entries()].sort(([a], [b]) => (a < b ? -1 : 1)));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(sorted, null, 2)}\n`);
  return map;
}

async function importRecipe(
  context: ImportContext,
  slug: string,
  categories: CategoryEntry,
): Promise<void> {
  const page = parseRecipePage(await fetchText(context, `${RECIPES_URL}${slug}/`), slug);
  const response = await context.fetcher(toRequestUrl(page.imageUrl, context.baseUrl));
  const downloads = mkdtempSync(join(tmpdir(), 'casa-icaco-image-'));
  try {
    const source = join(downloads, 'source.jpg');
    writeFileSync(source, Buffer.from(await response.arrayBuffer()));
    const folder = join(context.recipesDir, slug);
    mkdirSync(folder, { recursive: true });
    const photo = normalizePhoto(source, join(folder, 'photo.jpg'));
    const snapshot: Snapshot = {
      ...page,
      retrievedAt: context.retrievedAt,
      mealTypes: categories.mealTypes,
      diets: categories.diets,
      photoSha256: photo.sha256,
    };
    writeSnapshot(context.snapshotsDir, snapshot);
  } finally {
    rmSync(downloads, { recursive: true, force: true });
  }
}

export async function runImport({ args, env, deps, log }: ImportRun): Promise<number> {
  const { values } = parseArgs({
    args: [...args],
    options: { slug: { type: 'string' }, refresh: { type: 'boolean', default: false } },
  });
  const refresh = values.refresh;
  const context: ImportContext = {
    fetcher: createPoliteFetcher(deps),
    baseUrl: env['MEDLINEPLUS_BASE_URL'] ?? MEDLINEPLUS_ORIGIN,
    snapshotsDir: env['SNAPSHOTS_DIR'] ?? DEFAULT_SNAPSHOTS_DIR,
    recipesDir: env['RECIPES_DIR'] ?? DEFAULT_RECIPES_DIR,
    retrievedAt: new Date(deps.now()).toISOString().slice(0, 10),
  };

  const counts = { imported: 0, skipped: 0, failed: 0 };
  const categories = await loadCategories(context, refresh);
  const slugs = values.slug === undefined ? [...categories.keys()].sort() : [values.slug];

  for (const slug of slugs) {
    try {
      const entry = categories.get(slug);
      if (entry === undefined) {
        throw new Error('no MedlinePlus category lists this recipe');
      }
      const photo = join(context.recipesDir, slug, 'photo.jpg');
      if (!refresh && existsSync(snapshotPath(context.snapshotsDir, slug)) && existsSync(photo)) {
        counts.skipped += 1;
      } else {
        await importRecipe(context, slug, entry);
        counts.imported += 1;
      }
      const snapshot = readSnapshot(context.snapshotsDir, slug);
      if (snapshot !== null && writeScaffold(context.recipesDir, snapshot)) {
        log(`${slug}: scaffold written`);
      }
    } catch (error) {
      counts.failed += 1;
      log(`${slug}: FAILED ${(error as Error).message}`);
    }
  }

  log(
    `${String(counts.imported)} imported, ${String(counts.skipped)} skipped, ${String(counts.failed)} failed`,
  );
  return counts.failed > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await runImport({
    args: process.argv.slice(2),
    env: process.env,
    deps: { fetch: (url, init) => fetch(url, init), sleep, now: Date.now },
    log: (line) => {
      console.log(line);
    },
  });
}
