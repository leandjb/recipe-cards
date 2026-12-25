# Design

## Context

`pnpm verify` runs, in order: `format:check`, `lint`, `check`, `lint:slop`, `coverage`, `test:integration` and `test:e2e`. The suites `test:unit`, `test:integration` and `test:e2e` build or serve `dist/` where needed. All of them run inside the project container. The change `stabilize-quality-gate` already plans one full run and isolates test builds from the production content cache. This change covers the full run on the integrated code, after that change and all others are applied, and fixes whatever else fails.

## Decisions

### Run order

1. Run each stage of `pnpm verify` separately, with its full output saved, so that one failure does not hide the others.
2. Group the failures by root cause, not by test name. One broken helper can fail many tests.
3. Fix the groups in dependency order: shared helpers and configuration first, then units, then integration and end-to-end tests.

### Triage policy

For each failure, decide which side is wrong by reading the spec and the test:

- The production code breaks a requirement in `openspec/specs/`: fix the code.
- The test asserts something that no requirement states, or it depends on environment state (cache, timing, network, order): fix the test or the harness so it asserts the requirement without that dependency.
- The test and the spec disagree: stop and ask the user. Do not pick one side silently.
- The failure is a tooling or container problem: fix the configuration, and check it with a toolchain test.

Never use `.skip`, `.todo`, `it.fails`, lowered thresholds, removed assertions or `--passWithNoTests` to make a run pass.

### TDD for each fix

Following `AGENTS.md`, each code fix starts with a failing test that reproduces the defect, runs red, then gets the minimal change that turns it green. When a failing suite already reproduces the defect, the existing test serves as the red step and no new test is needed. Fixes to tests or harness code follow the same rule on the test itself: the test is shown to fail on the defect it guards against.

### No network, no human checks

Tests stay local. Each verification is a command with an expected exit code.

## Risks

- A failure may come from another change that is still unarchived. In that case the fix belongs to that change, and this change stops and reports it.
- Fixing one group may reveal failures that were hidden behind it. Repeat the full run until every stage exits 0.
