import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCommand, type CommandResult } from './process';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const buildDirs: string[] = [];

export interface SiteBuildOptions {
  // Folder with the recipe files; the default is the real content.
  readonly recipesDir?: string;
  // Gives the build its own content cache instead of the shared node_modules/.astro/ cache.
  readonly ownCache: boolean;
}

// Builds the site into a temporary folder inside the ignored .astro/ folder, because Astro moves
// files into the output folder and a rename across file systems fails. The folder holds `out/`
// and, when requested, `cache/`.
export function buildSite(options: SiteBuildOptions): CommandResult {
  const parent = join(repoRoot, '.astro');
  mkdirSync(parent, { recursive: true });
  const buildDir = mkdtempSync(join(parent, 'build-test-'));
  buildDirs.push(buildDir);
  return runCommand('pnpm', ['exec', 'astro', 'build', '--outDir', join(buildDir, 'out')], {
    cwd: repoRoot,
    env: {
      ASTRO_TELEMETRY_DISABLED: '1',
      ...(options.recipesDir === undefined ? {} : { RECIPES_DIR: options.recipesDir }),
      ...(options.ownCache ? { ASTRO_CACHE_DIR: join(buildDir, 'cache') } : {}),
    },
  });
}

// Removes every folder created by buildSite since the last call.
export function removeSiteBuilds(): void {
  for (const dir of buildDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
}
