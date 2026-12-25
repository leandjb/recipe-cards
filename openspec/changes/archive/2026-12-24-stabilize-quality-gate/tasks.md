# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason. The next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act` and `// Assert`. Integration tests in this change follow the same markers.

## 1. Baseline

- [x] 1.1 Run `pnpm verify` and `pnpm recipes:check`, and verify that both exit with code 0. If either fails, handle each failure under the triage policy in design D4 before continuing, and record it as a sub-bullet here.

## 2. Isolated test builds

- [x] 2.1 Red: create `tests/integration/build/clean-build.test.ts` per design D2, asserting that:
  - a production build run right after a fixture build exits with code 0;
  - the build output has no `[WARN]` or `[ERROR]` line, and the failure message lists the offending lines;
  - `node_modules/.astro/data-store.json` contains no `tests/fixtures/`.

  Run `pnpm exec vitest run tests/integration/build/clean-build.test.ts --project integration`, and verify that it fails with the duplicate-slug `pollo-con-mole` warning in the message.
- [x] 2.2 Green: add the optional `cacheDir` from `ASTRO_CACHE_DIR` to `astro.config.ts`, and give each build in `tests/integration/content/build-fails.test.ts` and in the clean-build test's fixture step its own `out/` and `cache/` folders under one temporary folder in `.astro/`, removed after each test (design D1). Verify that the command from 2.1 passes and that `pnpm exec vitest run tests/integration/content/build-fails.test.ts --project integration` still passes.

## 3. Toolchain config imports

- [x] 3.1 Red: add a test to `tests/integration/environment/toolchain.test.ts` that reads `astro.config.ts`, `vitest.config.ts`, `eslint.config.ts` and `prettier.config.ts`, and reports every relative import specifier without a file extension, with file and specifier. Verify that it fails naming `vitest.config.ts` and `./astro.config`.
- [x] 3.2 Green: change the import in `vitest.config.ts` to `./astro.config.ts`. Verify that:
  - the test from 3.1 passes;
  - `pnpm check` and `pnpm lint` exit with code 0;
  - `pnpm test:unit 2>&1 | grep -c VITE_CONFIG_NATIVE_IGNORE_WARNING` prints `0`.

## 4. Documentation

- [x] 4.1 Add Gotchas lines to `AGENTS.md`:
  - test builds MUST set `ASTRO_CACHE_DIR` and a temporary `--outDir`;
  - the production build MUST print no `[WARN]` line;
  - root config files import with explicit `.ts` extensions.

  Verify that `pnpm test:unit` passes, including the agents-md convention tests.

## 5. Final gate

- [x] 5.1 Delete `node_modules/.astro/`, then run `pnpm verify` twice in a row. Verify that both runs exit with code 0 and that neither log contains `[WARN]` (`grep -c "\[WARN\]"` prints `0`). Handle any failure under design D4: reproduce it alone, classify it, write a red test for product or flaky causes, fix the root cause, never skip or weaken tests, and record each case as a sub-bullet here.
  - Both runs exited 0, but `grep -c "\[WARN\]"` printed `1` in each log. The only match was the clean-build test's own title, `prints no [WARN] or [ERROR] line`, echoed by the Vitest reporter. Class: toolchain (log check false positive). Fix: retitled the test `prints no Astro warning or error line`; its assertions are unchanged. Two new runs on a deleted cache exited 0 with `0` `[WARN]` lines.
- [x] 5.2 Run `pnpm recipes:check` and verify that it reports `0 issue(s)`.
- [x] 5.3 Run `./node_modules/.bin/openspec validate stabilize-quality-gate --strict` and verify that it reports the change as valid.

## Workflow follow-up

- Fix the per-run pnpm binary download in the container setup, as part of the in-progress container work or a separate change.
