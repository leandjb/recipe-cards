# Tasks

All commands run as `docker compose run --rm app <command>`. Each stage's output is saved to `tests/e2e/.artifacts/verify/` or to a temporary directory, so that later stages can be compared with it.

## 1. Baseline run

- [x] 1.1 Run `pnpm format:check`, `pnpm lint`, `pnpm check` and `pnpm lint:slop` one by one; record each exit code and the failing items; verify each exits 0, or list every failure for section 2
  - `format:check` 0, `lint` 0, `check` 0 (0 errors, 0 warnings, 0 hints), `lint:slop` 0 (nothing found in 98 files). No failures.
- [x] 1.2 Run `pnpm coverage`; record each failing test and the coverage numbers; verify it exits 0 with 90% lines and 85% branches on `src/lib/**`, or list every failure for section 2
  - Exit 0. 490 unit tests pass. `src/lib/**`: 98.4% lines, 90.59% branches. No failures.
- [x] 1.3 Run `pnpm test:integration`; record each failing test; verify it exits 0, or list every failure for section 2
  - Exit 0. 37 files, 193 tests pass. No failures.
- [x] 1.4 Run `pnpm test:e2e`; record each failing test and the screenshot path from `tests/e2e/.artifacts/`; verify it exits 0, or list every failure for section 2
  - Exit 0. 9 files, 96 tests pass. No failures, so no screenshot was written.
- [x] 1.5 Group the recorded failures by root cause and write the groups in order of dependency in the apply notes; verify every failure from section 1 belongs to exactly one group
  - No failures were recorded, so there are no root-cause groups. No stage log contains `[WARN]`, `[ERROR]` or a Vite `(!)` warning. Logs: `tests/e2e/.artifacts/verify/stage-*.log`.

## 2. Fix each root-cause group

For each group from 1.5, repeat the red and green steps below. Each group is closed before the next one starts.

- [x] 2.1 Red: add or confirm a failing test that reproduces the group's defect; verify it fails for the expected reason, not for a missing import or syntax error
  - No group from 1.5; nothing to reproduce.
- [x] 2.2 Green: apply the minimal fix at the root cause chosen by the triage policy in `design.md`; verify the test from 2.1 passes without changing its assertions
  - No group from 1.5; no fix needed.
- [x] 2.3 Verify no regression in the suite the group came from: run the same command as in section 1 and verify it exits 0 for that stage
  - No group from 1.5; the section 1 stages already exit 0.

If a group is caused by a requirement that conflicts with an existing spec, do not run 2.1 or 2.2. Stop and ask the user, as the triage policy says.

## 3. Final gate

- [x] 3.1 Run `pnpm verify` from start to end on a clean `node_modules/.astro/` cache; verify it exits 0
  - Exit 0 after deleting `node_modules/.astro/`. Log: `tests/e2e/.artifacts/verify/final-verify.log`.
- [x] 3.2 Run `pnpm build` and check its output; verify it prints no line that starts with `[WARN]` or `[ERROR]`
  - Exit 0 with 0 `[WARN]` and 0 `[ERROR]` lines.
- [x] 3.3 Run `pnpm recipes:check`; verify it exits 0 and reports 0 issues
  - Exit 0: `Checked 238 recipe(s): 0 issue(s).`
- [x] 3.4 Run `pnpm test:unit`, `pnpm test:integration` and `pnpm test:e2e` a second time without changes; verify each exits 0, so that no failure depends on the cache or on order
  - All three exit 0 again: 490 unit, 193 integration and 96 end-to-end tests pass.
