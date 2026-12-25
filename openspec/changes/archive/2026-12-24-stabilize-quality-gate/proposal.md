# Proposal

## Why

The full quality gate was run on 2026-12-24 with each `pnpm verify` stage on its own, plus `pnpm recipes:check`, and every stage passed:

| Stage | Result |
|---|---|
| `format:check`, `lint`, `check`, `lint:slop` | pass, 0 findings |
| `coverage` (unit) | 464 tests pass; `src/lib/` 98.37% lines, 90.55% branches |
| `test:integration` | 170 tests pass |
| `test:e2e` | 62 tests pass |
| `recipes:check` | 238 recipes, 0 issues |

The logs still show defects that a green run hides:

1. **Test content leaks into the production build.** `tests/integration/content/build-fails.test.ts` builds the site with `RECIPES_DIR=./tests/fixtures/recipes/valid`. That build writes the shared content cache in `node_modules/.astro/`. The next production build then warns `recipes contains multiple entries with the same slug: pollo-con-mole` and lists both the fixture and the real file. Which entry wins depends on the cache, not on the source. Today the fixture matches the real recipe, so the site looks right only by luck.
2. **Build warnings do not fail the gate.** The duplicate-slug warning appeared in the e2e build log while `pnpm verify` still passed. Nothing stops the next warning either.
3. **The Vitest config uses a deprecated import.** `vitest.config.ts` imports `./astro.config` without an extension. Vite warns on every test run that this will break when `configLoader: 'native'` becomes the default.

## What Changes

- Give every test-triggered site build its own content cache, so that it cannot change the cache used by `pnpm build`.
- Add an integration test that fails when a production build prints an Astro `[WARN]` or `[ERROR]` line, including right after a fixture build.
- Import the Astro config with its `.ts` extension in `vitest.config.ts`, and guard the rule with a toolchain test.
- End with a full `pnpm verify` run. Any failure found then MUST be fixed at its root cause under the triage policy in `design.md`, never by skipping, weakening or deleting a test.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `quality-gates`: new requirements for isolated test builds, a warning-free production build and toolchain configs that stay compatible with the native config loader.

## Impact

- Code: `astro.config.ts` (an optional cache directory from the environment), `vitest.config.ts`.
- Tests: `tests/integration/content/build-fails.test.ts`, a new `tests/integration/build/clean-build.test.ts`, `tests/integration/environment/toolchain.test.ts`.
- No runtime or user-visible change. The deployed site is identical when the cache is clean.
- Out of scope: the container downloads the pnpm 12.30.1 binary on every `docker compose run`, because the pnpm launcher's cache is not persisted. This is a network dependency of the toolchain, not of the tests. The container setup (`Dockerfile`, `compose.yaml`) is being changed by separate, uncommitted work, so this fix belongs to that work or to a follow-up change.
- Ordering: `quality-gates` comes from `add-agents-context-and-foundation`, which SHOULD be archived first. This change has only ADDED requirements, so archive does not depend on it.
