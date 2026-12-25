# Proposal

## Why

The changes in `openspec/changes/` are planned to be applied in sequence. Each one is verified in isolation, so no single run proves that the whole suite passes once every change is in place. Failures can appear only when the pieces interact: shared content, shared styles, shared test helpers and the production build. The project needs one run of every test suite on the integrated code, and a fix for each failure that is not caused by a wrong test.

## What Changes

- Run every test suite on the integrated repository: unit, integration and end-to-end, together with the static checks that `pnpm verify` runs.
- For each failure, find the root cause and fix it in the production code, the build configuration or the test harness, whichever is actually wrong.
- Write a failing test that reproduces each defect before fixing it, when the defect is not already covered by a test.
- Never skip, weaken, delete or mark as expected-failure a test to make the run pass.
- Stop and ask the user, instead of changing it, when a failure shows that a requirement in an existing spec is wrong or missing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The fixes restore behavior that existing specs already require. If a failure shows that a requirement must change, the change stops and the user decides, as stated above.

## Impact

- Code: any file that a failing suite exposes, limited to the root cause. Likely areas are `src/`, `tests/`, `vitest.config.ts`, `astro.config.ts` and the recipe content.
- Commands: `pnpm verify` and its stages, all run in the container with `docker compose run --rm app <command>`.
- Dependencies: none added. Versions stay pinned.
- Ordering: this change MUST be applied last, after every other change in `openspec/changes/` is applied and archived, so that the suites test the final code.
