import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, it, expect } from 'vitest';
import { parse } from 'yaml';
import { runImport } from '../../../src/tools/importer/cli';
import { sha256Of } from '../../../src/tools/importer/photo';

const fixtures = join(process.cwd(), 'tests/fixtures/medlineplus/recipes');
const RECIPES = ['pollo-con-mole', 'barquitos-de-calabacita'];

// A category page that links the given recipes with absolute MedlinePlus URLs.
const categoryPage = (slugs: readonly string[]): string =>
  `<html><body>${slugs.map((slug) => `<a href="https://medlineplus.gov/spanish/recetas/${slug}/">${slug}</a>`).join('')}</body></html>`;

const CATEGORY_PAGES: Record<string, string> = {
  cena: categoryPage(RECIPES),
  'sin-gluten': categoryPage(['barquitos-de-calabacita']),
};

let workDir = '';
let server: Server;
let baseUrl = '';
let image: Buffer;
const requests: string[] = [];

beforeAll(async () => {
  workDir = mkdtempSync(join(tmpdir(), 'casa-icaco-import-'));
  const imageFile = join(workDir, 'share.jpg');
  execFileSync('magick', ['-seed', '3', '-size', '600x315', 'plasma:', imageFile]);
  image = readFileSync(imageFile);

  server = createServer((request, response) => {
    const path = request.url ?? '/';
    requests.push(path);
    const category = /^\/spanish\/recetas\/([a-z0-9-]+)\/$/.exec(path)?.[1] ?? '';
    if (path.startsWith('/images/')) {
      response.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(image);
    } else if (RECIPES.includes(category)) {
      response.writeHead(200).end(readFileSync(join(fixtures, `${category}.html`)));
    } else if (category.length > 0) {
      response.writeHead(200).end(CATEGORY_PAGES[category] ?? categoryPage([]));
    } else {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => {
      resolve();
    });
  });
  rmSync(workDir, { recursive: true, force: true });
});

const run = async (args: string[] = []) => {
  requests.length = 0;
  const lines: string[] = [];
  const exitCode = await runImport({
    args,
    env: {
      MEDLINEPLUS_BASE_URL: baseUrl,
      SNAPSHOTS_DIR: join(workDir, 'data/medlineplus'),
      RECIPES_DIR: join(workDir, 'recipes'),
    },
    deps: { fetch, sleep: () => Promise.resolve(), now: () => Date.parse('2026-12-23T12:00:00Z') },
    log: (line) => lines.push(line),
  });
  return { exitCode, lines, requests: [...requests] };
};

describe('import:medlineplus', () => {
  it('writes a snapshot, a photo and a scaffold for every listed recipe', async () => {
    // Arrange
    const snapshotFile = join(workDir, 'data/medlineplus/barquitos-de-calabacita.json');

    // Act
    const result = await run();

    // Assert
    expect(result.exitCode, result.lines.join('\n')).toBe(0);
    expect(result.requests.filter((path) => path.startsWith('/images/'))).toHaveLength(2);
    const snapshot = JSON.parse(readFileSync(snapshotFile, 'utf8')) as Record<string, unknown>;
    const photo = join(workDir, 'recipes/barquitos-de-calabacita/photo.jpg');
    expect(snapshot).toMatchObject({
      slug: 'barquitos-de-calabacita',
      url: 'https://medlineplus.gov/spanish/recetas/barquitos-de-calabacita/',
      imageUrl: 'https://medlineplus.gov/images/recipe_zucchinipizzaboats_fb.jpg',
      retrievedAt: '2026-12-23',
      mealTypes: ['dinner'],
      diets: ['gluten-free'],
      photoSha256: sha256Of(photo),
    });
    const scaffold = parse(
      readFileSync(join(workDir, 'recipes/barquitos-de-calabacita/recipe.yaml'), 'utf8'),
    ) as Record<string, unknown>;
    expect(scaffold['diets']).toEqual(['gluten-free', 'low-carb']);
    expect(existsSync(join(workDir, 'recipes/pollo-con-mole/photo.jpg'))).toBe(true);
    expect(result.lines.at(-1)).toMatch(/2 imported, 0 skipped, 0 failed/);
  });

  it('makes no request on a second run', async () => {
    // Arrange
    const snapshotFile = join(workDir, 'data/medlineplus/pollo-con-mole.json');
    const before = readFileSync(snapshotFile, 'utf8');

    // Act
    const result = await run();

    // Assert
    expect(result.exitCode).toBe(0);
    expect(result.requests).toEqual([]);
    expect(readFileSync(snapshotFile, 'utf8')).toBe(before);
    expect(result.lines.at(-1)).toMatch(/0 imported, 2 skipped, 0 failed/);
  });

  it('refreshes one recipe when asked', async () => {
    // Arrange
    const args = ['--slug', 'pollo-con-mole', '--refresh'];

    // Act
    const result = await run(args);

    // Assert
    expect(result.exitCode).toBe(0);
    expect(result.requests.filter((path) => !path.startsWith('/images/'))).toContain(
      '/spanish/recetas/pollo-con-mole/',
    );
    expect(result.requests).not.toContain('/spanish/recetas/barquitos-de-calabacita/');
    expect(result.lines.at(-1)).toMatch(/1 imported, 0 skipped, 0 failed/);
  });

  it('exits 1 for a slug that no category lists', async () => {
    // Arrange
    const args = ['--slug', 'receta-inexistente'];

    // Act
    const result = await run(args);

    // Assert
    expect(result.exitCode).toBe(1);
    expect(result.lines.join('\n')).toMatch(/receta-inexistente/);
  });
});
