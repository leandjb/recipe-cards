# Spec Delta

## ADDED Requirements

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
