// Validates recipe files: `pnpm recipes:check [slug...]`. Prints `slug path: message` lines and
// exits 1 on any issue. RECIPES_DIR and SNAPSHOTS_DIR override the folders for tests.
import { fileURLToPath } from 'node:url';
import {
  checkRecipes,
  DEFAULT_RECIPES_DIR,
  DEFAULT_SNAPSHOTS_DIR,
  formatIssue,
  listRecipeSlugs,
} from './check-recipes.ts';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const recipesDir = process.env['RECIPES_DIR'] ?? DEFAULT_RECIPES_DIR;
  const slugs = process.argv.slice(2);
  const issues = checkRecipes({
    recipesDir,
    snapshotsDir: process.env['SNAPSHOTS_DIR'] ?? DEFAULT_SNAPSHOTS_DIR,
    slugs,
  });
  for (const issue of issues) {
    console.log(formatIssue(issue));
  }
  const count = slugs.length > 0 ? slugs.length : listRecipeSlugs(recipesDir).length;
  console.log(`Checked ${String(count)} recipe(s): ${String(issues.length)} issue(s).`);
  process.exitCode = issues.length > 0 ? 1 : 0;
}
