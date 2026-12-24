# Design

## Context

See `proposal.md` for the gate results and the three defects. Observed facts:

- `src/content.config.ts` reads recipes from `process.env['RECIPES_DIR'] ?? './src/content/recipes'`, and the glob loader's id is the folder name. Fixture folders reuse real slugs (`pollo-con-mole`).
- `build-fails.test.ts` runs `pnpm exec astro build --outDir <.astro/build-test-*>` with `RECIPES_DIR` set. The output folder is isolated, but Astro's `cacheDir` (default `node_modules/.astro/`, which holds `data-store.json`) is shared with every other build.
- Log sequence on 2026-12-24:
  1. The `astro build` at the start of `pnpm test:integration` was clean.
  2. The integration suite then ran the fixture builds.
  3. The `astro build` at the start of `pnpm test:e2e` printed the duplicate-slug warning, listing `tests/fixtures/recipes/valid/pollo-con-mole/recipe.yaml` and `src/content/recipes/pollo-con-mole/recipe.yaml`.

  This identifies the shared cache as the channel.
- `pnpm verify` runs integration before e2e, so every CI run builds the deployed `dist/`-equivalent after a fixture build. `deploy.yml` builds in a fresh job, so the deployed site is not affected today, but local `pnpm build` after tests is.
- The Vite warning is printed by Vitest 5 for `vitest.config.ts:3`: `import "./astro.config" without a file extension`.

## Goals / Non-Goals

**Goals:**

- Production builds are independent of any test that ran before them.
- New build warnings turn the gate red instead of hiding in logs.
- A repeatable procedure for fixing whatever the final gate run reports.

**Non-Goals:**

- No change to the container, Corepack or the pnpm launcher (see the proposal's out-of-scope note).
- No renaming of fixture slugs. Fixtures intentionally mirror real recipes, and isolation removes the collision at its source.
- No log-scraping of Vitest or third-party tools beyond Astro's own `[WARN]` and `[ERROR]` tags.

## Decisions

### D1. Per-build cache directory from the environment

`astro.config.ts` sets `cacheDir: process.env['ASTRO_CACHE_DIR']` only when the variable is defined, and keeps Astro's default otherwise. `build-fails.test.ts` creates one temporary folder per build under `.astro/build-test-*`, with `out/` and `cache/` inside it. It passes `--outDir <tmp>/out` and `ASTRO_CACHE_DIR=<tmp>/cache`, and the existing `afterEach` removes the whole folder.

Alternatives considered:

- Deleting `node_modules/.astro/data-store.json` after the test: rejected, because it races with parallel builds and hides the coupling instead of removing it.
- Running `astro build --force` in production: rejected, because it slows every build and does not stop tests from writing the shared cache.
- Renaming fixture slugs: rejected, because the next fixture could collide again.

### D2. Clean-build test

A new `tests/integration/build/clean-build.test.ts`:

1. Runs one fixture build exactly as `build-fails.test.ts` does, which reproduces the contamination path.
2. Runs `pnpm exec astro build --outDir <tmp>` with the default content and the default cache.
3. Asserts exit status 0 and that no output line matches `/\[(WARN|ERROR)\]/`. The failure message lists the matching lines.
4. Asserts that `node_modules/.astro/data-store.json` does not contain `tests/fixtures/`.

The test uses the existing `runCommand` helper and the 180-second timeout used by the other build tests. A full build takes about 3 seconds today. Building into a temporary `outDir` keeps `dist/`, which other integration tests read, untouched.

### D3. Explicit extensions in root configs

`vitest.config.ts` imports `./astro.config.ts`. `tsconfig.json` extends `astro/tsconfigs/strictest`, and `src/tools/` already uses `.ts` relative imports, so the type check accepts it. A test in `tests/integration/environment/toolchain.test.ts` reads the four root config files and reports every relative import specifier (`from './...'` or `from '../...'`) that has no extension.

### D4. Triage policy for the final gate run

The last group of tasks runs `pnpm verify` after D1 to D3 are in place. For each failure:

1. Reproduce it alone, using the narrowest command (a single file through `pnpm exec vitest run <file> --project <level>`).
2. Classify the cause, and fix only the side the classification names:
   - product defect: fix `src/`;
   - wrong test: fix the test, which is allowed only when the test contradicts a spec scenario, and the task note MUST quote the scenario;
   - flaky test (environment or timing): remove the nondeterminism, for example by injecting time or awaiting a condition instead of sleeping;
   - toolchain: fix the config.
3. A fix MUST NOT skip, delete, loosen or `.only`/`.skip` a test, MUST NOT lower coverage thresholds, and MUST NOT add lint or type suppressions.
4. Every product or flaky fix starts with a red test that reproduces the failure (TDD).
5. Record each failure, its class and its fix as a sub-bullet under the task that found it.

If the run is green, the task completes with no code change.

## Risks / Trade-offs

- [The clean-build test adds about 6 seconds and two builds to the integration level] → It is accepted, because it guards the deploy artifact. It reuses the existing timeout.
- [An Astro upgrade may add benign warnings and turn the gate red] → This is intended: the warning MUST be resolved or the upgrade deferred. The test message names the line.
- [`ASTRO_CACHE_DIR` could be set by accident in a developer shell] → It only relocates the cache, and production behavior stays correct.

## Migration Plan

No migration. After this change, developers MAY delete `node_modules/.astro/` once to drop an already-contaminated cache. The clean-build test detects a contaminated cache in any case.
