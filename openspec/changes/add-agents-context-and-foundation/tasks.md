# Tasks

All commands run as `docker compose run --rm app <command>` unless stated otherwise. Tasks marked "red" MUST end with the new tests failing for the expected reason; the following "green" task MUST make them pass without changing the tests.

## 1. Container toolchain

- [ ] 1.1 Add `Dockerfile` (`node:24.24-trixie-slim`; apt `chromium`, `imagemagick`, `git`, `fonts-noto-core`, `ca-certificates`; Corepack enabled; `magick` symlink when missing; `USER node`), `.dockerignore` and `compose.yaml` (`app` and `dev` services, pnpm store volume, `user: "${UID:-1000}:${GID:-1000}"`); verify `docker compose build app` exits 0
- [ ] 1.2 Rewrite `package.json` (`private: true`, `type: module`, `engines.node: ">=24"`, keep `packageManager` and `devEngines`, move `@fission-ai/openspec` to `devDependencies`) and add `.npmrc` with `save-exact=true`; verify `pnpm install` regenerates `pnpm-lock.yaml` and `pnpm install --frozen-lockfile` then exits 0

## 2. Test harness and conventions

- [ ] 2.1 Add `vitest.config.ts` (Astro `getViteConfig()`, projects `unit`, `integration`, `e2e`), the `tests/{unit,integration,e2e,fixtures,helpers}/` tree and the `test`, `test:unit`, `test:integration`, `test:e2e`, `coverage` scripts; verify `pnpm test:unit --passWithNoTests` exits 0
- [ ] 2.2 Red: write AAA unit tests for `tests/helpers/conventions/aaa.ts` with fixtures in `tests/fixtures/conventions/aaa/` (valid case, missing `// Arrange`, `// Assert` before `// Act`, accepted `// Act & Assert`); verify `pnpm test:unit` fails only on these tests
- [ ] 2.3 Green: implement the AAA checker with the TypeScript compiler API; verify the tests from 2.2 pass
- [ ] 2.4 Add `tests/unit/conventions/aaa-structure.test.ts` applying the checker to every file under `tests/unit/`; verify it passes
- [ ] 2.5 Red: write unit tests for `tests/helpers/conventions/english-only.ts` (accented text in a `.ts` file flagged; inline code and fenced code in `.md` ignored; exempt paths ignored; file and line reported); verify they fail
- [ ] 2.6 Green: implement the English-only checker over `git ls-files --cached --others --exclude-standard`; verify the tests from 2.5 pass
- [ ] 2.7 Add `tests/unit/conventions/english-only.test.ts` for the repository; verify it passes
- [ ] 2.8 Red: write AAA unit tests with fixtures for `tests/helpers/conventions/no-tests-in-src.ts` (a `*.test.ts` or `*.spec.ts` under `src/` is flagged) and `tests/helpers/conventions/pinned-versions.ts` (`^`, `~`, `>`, `*` and `latest` are flagged); verify they fail
- [ ] 2.9 Green: implement both checkers and add repository-wide tests in `tests/unit/conventions/`; verify `pnpm test:unit` passes

## 3. Toolchain probe and static checks

- [ ] 3.1 Add `tests/integration/environment/toolchain.test.ts` asserting Node.js 24.x, the `packageManager` pnpm version, an executable Chromium at `CHROME_PATH` or `/usr/bin/chromium`, ImageMagick 7.x through `magick -version`, and that a file written to the workspace is owned by the container's UID and GID; verify `pnpm test:integration` passes
- [ ] 3.2 Add `tsconfig.json` (extends `astro/tsconfigs/strictest`, `erasableSyntaxOnly: true`), `eslint.config.ts` (typescript-eslint strict-type-checked, `eslint-plugin-astro`, `jiti`) and `prettier.config.ts` (`prettier-plugin-astro`) with the `lint`, `format:check` and `check` scripts; verify each script exits 0
- [ ] 3.3 Add `unslop-anything@4.0.0` as a devDependency and the `lint:slop` script (`unslop-anything detect src`); verify it exits 0

## 4. Astro skeleton and site delivery

- [ ] 4.1 Red: write AAA unit tests for `withBase(path, base)` in `src/lib/site/paths.ts` (root path, nested path, trailing slash kept, already-prefixed path unchanged, absolute external URL unchanged); verify they fail
- [ ] 4.2 Green: implement `withBase()` and the `href()` wrapper over `import.meta.env.BASE_URL`; verify the tests from 4.1 pass
- [ ] 4.3 Add a minimal Astro skeleton: `astro.config.ts` with `site` only, `src/lib/copy/es-co.ts` with the placeholder strings, `src/layouts/BaseLayout.astro` (title from copy) and `src/pages/index.astro`; verify `pnpm build` writes `dist/index.html`
- [ ] 4.4 Red: write `tests/integration/build/output.test.ts` asserting that every `dist/**/*.html` has `lang="es-CO"`, that every internal `href`/`src` starts with `/recipe-cards/`, and that external URLs are unchanged; verify it fails on the skeleton build
- [ ] 4.5 Green: set `base: '/recipe-cards'`, `trailingSlash: 'always'`, static output and directory format, add `lang="es-CO"` to the layout and route internal links through `href()`; verify `pnpm build && pnpm test:integration` passes
- [ ] 4.6 Add the e2e harness: `globalSetup` serving `dist/` with `astro preview` on port 4322, `tests/helpers/e2e/` (`openPage`, `expectNoA11yViolations` with WCAG 2.2 A/AA tags, `expectNoHorizontalOverflow`, screenshot-on-failure to `tests/e2e/.artifacts/`), and `tests/e2e/home.test.ts` (status 200, `Casa Icaco` in the title, no accessibility violations, no overflow at 320, 768 and 1280 pixels wide); verify `pnpm test:e2e` passes
- [ ] 4.7 Configure coverage thresholds (90% lines, 85% branches on `src/lib/**`); verify `pnpm coverage` exits 0, and exits non-zero when a temporary untested function is added to `src/lib/`

## 5. Agent context and skills

- [ ] 5.1 Update `.gitignore` (ignore `.agents/*` except `.agents/skills/`, plus `dist/`, `.astro/`, `coverage/`, `tests/e2e/.artifacts/`); verify `git check-ignore .agents/skills/openspec-propose/SKILL.md` exits 1
- [ ] 5.2 Vendor the design review skill with `pnpm dlx unslop-anything@4.0.0 --dir .agents/skills`; verify `.agents/skills/unslop-anything/SKILL.md` declares `name: unslop-anything`
- [ ] 5.3 Red: write AAA unit tests for `tests/helpers/conventions/skills.ts` with fixtures (valid skill, uppercase name, consecutive hyphens, leading hyphen, name-directory mismatch, 1025-character description, 501-character compatibility, 501-line body); verify they fail
- [ ] 5.4 Green: implement the skills checker and add `tests/unit/conventions/skills.test.ts` over `.agents/skills/*/SKILL.md`; verify both pass
- [ ] 5.5 Red: write AAA unit tests for `tests/helpers/conventions/agents-md.ts` with fixtures (missing section, wrong section order, rule line without RFC 2119 keyword, missing rule topic, incomplete glossary row, unknown `pnpm` script, missing architecture path, unlisted skill, stale skill entry); verify they fail
- [ ] 5.6 Green: implement the `AGENTS.md` checker; verify the tests from 5.5 pass
- [ ] 5.7 Write `AGENTS.md` following design D7 (all nine sections, glossary with Spanish labels in inline code, architecture table limited to existing paths, commands table, skills index for the six OpenSpec skills and `unslop-anything`) and add `tests/unit/conventions/agents-md.test.ts`; verify it passes together with the English-only test
- [ ] 5.8 Update `openspec/config.yaml` with the `context` and `rules.tasks` from design D10; verify `openspec instructions tasks --change add-agents-context-and-foundation --json` returns the configured context and rules

## 6. Continuous integration and delivery

- [ ] 6.1 Red: write `tests/integration/ci/workflows.test.ts` asserting that `ci.yml` triggers on `push` and `pull_request`, builds the repository `Dockerfile` and runs `pnpm verify` through `docker compose run`, and uploads `tests/e2e/.artifacts/` on failure; and that `deploy.yml` triggers only on `main`, runs verification, has a build job with `needs` on verification, and deploys with `actions/deploy-pages` under `pages: write` and `id-token: write`; verify it fails
- [ ] 6.2 Green: add `.github/workflows/ci.yml` and `.github/workflows/deploy.yml` per design D9; verify the test from 6.1 passes
- [ ] 6.3 Add the `verify` script (format check, lint, type check, `lint:slop`, coverage, integration, e2e, in that order); verify `docker compose run --rm app pnpm verify` exits 0 on the clean tree and exits non-zero after introducing a deliberate lint error, then revert it

## Workflow follow-up

- Set the GitHub Pages source of `leandjb/recipe-cards` to "GitHub Actions" (repository administrator setting, for example `gh api -X POST repos/leandjb/recipe-cards/pages -f build_type=workflow`).
- Push to `main` and check the deploy run with `gh run list --workflow deploy.yml`.
- Archive this change after it is merged.
