# quality-gates Specification

## Purpose
Defines the automated checks that decide whether any change is acceptable: three test levels, enforced conventions, coverage, accessibility auditing and one verification gate that CI runs on every push. No acceptance step relies on human verification.

## Requirements

### Requirement: Separate test levels

The project SHALL keep unit tests in `tests/unit/`, integration tests in `tests/integration/` and end-to-end tests in `tests/e2e/`, each runnable alone through `pnpm test:unit`, `pnpm test:integration` and `pnpm test:e2e`. Test files MUST NOT exist under `src/`.

#### Scenario: Run one level

- **WHEN** `pnpm test:unit` runs
- **THEN** only files under `tests/unit/` execute

#### Scenario: Test file inside src

- **WHEN** a file matching `*.test.ts` is added under `src/`
- **THEN** the convention check fails and names the file

### Requirement: Arrange-Act-Assert unit tests

Every unit test case SHALL contain the comment markers `// Arrange`, `// Act` and `// Assert` in that order. A case that asserts a thrown error MAY combine the last two as `// Act & Assert`.

#### Scenario: Well-structured test

- **WHEN** the AAA check reads a unit test case containing the three markers in order
- **THEN** it reports no violation

#### Scenario: Missing marker

- **WHEN** a unit test case has no `// Arrange` marker
- **THEN** the AAA check fails and reports the file, line and test name

#### Scenario: Markers out of order

- **WHEN** a unit test case places `// Assert` before `// Act`
- **THEN** the AAA check fails and reports the file, line and test name

### Requirement: English-only sources

Tracked source, comment, test, configuration and Markdown files SHALL NOT contain Spanish-specific characters (`á é í ó ú ü ñ ¿ ¡`, either case) outside Markdown inline code spans and fenced code blocks. Exempt: `src/content/`, `src/lib/copy/`, `data/`, `tests/fixtures/` and the vendored third-party skill `.agents/skills/unslop-anything/`.

#### Scenario: Spanish text in a component

- **WHEN** a component file contains the literal text `Recetas fáciles`
- **THEN** the English-only check fails and reports the file and line

#### Scenario: Spanish term inside inline code in documentation

- **WHEN** `AGENTS.md` contains the inline code span `Secreto de la abuela`
- **THEN** the English-only check reports no violation for that span

#### Scenario: Copy module is exempt

- **WHEN** `src/lib/copy/es-co.ts` contains `Próximamente`
- **THEN** the English-only check reports no violation

#### Scenario: Spanish example inside a fenced code block

- **WHEN** a project skill shows the example `Lave el arroz` inside a fenced code block
- **THEN** the English-only check reports no violation for that block

### Requirement: Coverage of pure logic

Unit tests SHALL cover at least 90% of lines and 85% of branches of `src/lib/`. The coverage command MUST fail below either threshold.

#### Scenario: Coverage below threshold

- **WHEN** line coverage of `src/lib/` falls below 90%
- **THEN** `pnpm coverage` exits with a non-zero status

### Requirement: End-to-end tests run on the production build

End-to-end tests SHALL run against the static production build served locally, in headless Chromium inside the project container, and MUST NOT require network access beyond the local server.

#### Scenario: E2E against the build

- **WHEN** `pnpm test:e2e` runs
- **THEN** it builds the site, serves the build locally and drives Chromium against the served build

### Requirement: Automated accessibility audit

Every page visited by an end-to-end test SHALL report zero WCAG 2.2 level A and AA violations from the automated accessibility audit.

#### Scenario: Violation detected

- **WHEN** a page contains an image without alternative text
- **THEN** the end-to-end accessibility assertion fails and lists the violation

### Requirement: No horizontal overflow

Every page visited by an end-to-end test SHALL render without horizontal scrolling at viewport widths of 320, 768 and 1280 CSS pixels.

#### Scenario: Narrow phone

- **WHEN** the home page renders at 320 × 568 CSS pixels
- **THEN** the document scroll width does not exceed the viewport width

### Requirement: Single verification gate

`pnpm verify` SHALL run, in order: format check, lint, type check, AI-look detector, unit tests with coverage, integration tests and end-to-end tests. It MUST exit with a non-zero status when any step fails.

#### Scenario: All gates pass

- **WHEN** every step succeeds
- **THEN** `pnpm verify` exits with status 0

#### Scenario: One gate fails

- **WHEN** the lint step reports an error
- **THEN** `pnpm verify` exits with a non-zero status

### Requirement: CI enforcement

Every push and every pull request SHALL trigger a CI job that runs `pnpm verify` in the project container and reports its result as a commit status.

#### Scenario: Pull request opened

- **WHEN** a pull request is opened against `main`
- **THEN** the CI workflow runs `pnpm verify` and publishes a pass or fail status

#### Scenario: E2E failure evidence

- **WHEN** an end-to-end test fails in CI
- **THEN** the job uploads the failure screenshots as a workflow artifact

### Requirement: Isolated test builds

A site build started by a test SHALL use its own output folder and its own content cache. After any test build, the content cache used by `pnpm build` MUST NOT reference any file under `tests/`.

#### Scenario: Fixture build before a production build

- **WHEN** the build test builds the site from `tests/fixtures/recipes/valid` and then `pnpm build` runs
- **THEN** the production build reports no duplicate recipe slug
- **AND** the production content cache references no path under `tests/fixtures/`

### Requirement: Warning-free production build

The production build SHALL complete without any Astro warning or error line. A build that prints a line tagged `[WARN]` or `[ERROR]` MUST fail the integration tests and report the line.

#### Scenario: Clean build

- **WHEN** the clean-build integration test builds the site from `src/content/recipes`
- **THEN** the build exits with status 0 and its output contains no `[WARN]` and no `[ERROR]` line

#### Scenario: Warning introduced

- **WHEN** a build prints `[WARN] [glob-loader] recipes contains multiple entries with the same slug`
- **THEN** the clean-build test fails and its message contains that line

### Requirement: Toolchain configs use explicit extensions

Relative imports in the root TypeScript config files (`astro.config.ts`, `vitest.config.ts`, `eslint.config.ts`, `prettier.config.ts`) SHALL include the file extension, so that they load with Vite's native config loader.

#### Scenario: Import without extension

- **WHEN** `vitest.config.ts` contains `import astroConfig from './astro.config'`
- **THEN** the toolchain test fails and names the file and the import

#### Scenario: Import with extension

- **WHEN** `vitest.config.ts` contains `import astroConfig from './astro.config.ts'`
- **THEN** the toolchain test passes
