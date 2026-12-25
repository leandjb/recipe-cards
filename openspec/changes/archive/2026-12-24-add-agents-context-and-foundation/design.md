# Design

## Context

See `proposal.md` for motivation. Observed state of the repository:

- Only `README.md`, `LICENSE` (GPLv3), `.gitignore`, `package.json`, `pnpm-lock.yaml` and an initialized `openspec/` exist. `package.json` declares `packageManager: pnpm@12.30.1` through `devEngines`, so `npx` fails in this repository and pnpm MUST be used.
- `.gitignore` ignores `.agents/` and `.claude/`, so the OpenSpec skills in `.agents/skills/` are not versioned today.
- The host is WSL2 with Debian 13, Docker 26.1 and Docker Compose 2.26. Node 24 is installed on the host, but no browser or ImageMagick is, and the user does not want either installed on the host.
- The Git remote is `git@github.com:leandjb/recipe-cards.git`, so the public site URL is `https://leandjb.github.io/recipe-cards/`.
- Debian 13 (trixie) ships Chromium 156 and ImageMagick 7.1.1. The official `node:24-trixie-slim` image exists.

## Goals / Non-Goals

**Goals:**

- One container image runs every command locally and in CI.
- `AGENTS.md` is accurate on day one because automated checks verify its sections, commands, paths and skills index.
- The TDD loop works from the first commit: red and green states are observable with one command per test level.
- Conventions that the user made mandatory (English, AAA, no tests in `src/`) are enforced by tests, not by review.

**Non-Goals:**

- No brand, design tokens, recipes or real pages. Later changes add them.
- No visual-regression screenshots: baselines would need human acceptance.
- No Lighthouse runs: its scores fluctuate between runs. Later changes use deterministic performance-budget tests instead.

## Decisions

### D1. One development image, two Compose services

`Dockerfile` is based on `node:24.24-trixie-slim`. It installs `chromium`, `imagemagick`, `git`, `fonts-noto-core` and `ca-certificates` with apt, enables Corepack so the `packageManager` pnpm version is used, and runs as the `node` user (UID 1000). If the Debian package does not expose a `magick` binary, the image adds a symlink to the ImageMagick 7 entry point.

`compose.yaml` defines:

- `app`: bind-mounts the repository at `/workspace`, keeps the pnpm store in a named volume and sets `user: "${UID:-1000}:${GID:-1000}"`.
- `dev`: extends `app`, publishes port 4321 and runs `pnpm dev --host 0.0.0.0`.

Every command is `docker compose run --rm app pnpm <script>`.

- *Alternative:* VS Code dev containers. Rejected: editor-specific, and CI would still need its own definition.
- *Alternative:* separate images for build, e2e and tools. Rejected (KISS): one image keeps CI and local runs identical. The extra size of Chromium and ImageMagick is acceptable.

### D2. Astro static site for a GitHub Pages subpath

`astro.config.ts` sets `site: 'https://leandjb.github.io'`, `base: '/recipe-cards'`, `trailingSlash: 'always'`, `output: 'static'` and `build.format: 'directory'`.

- **Base-aware links:** internal links are built with a pure helper `withBase(path, base)` in `src/lib/site/paths.ts` (unit-tested), wrapped by a thin `href()` that reads `import.meta.env.BASE_URL`.
- **Spanish URLs:** public URLs are Spanish because they are user-facing. Route files in `src/pages/` therefore use Spanish names (for example `recetas/`). This is the only allowed exception to English file names, because Astro derives URLs from those names.

### D3. Spanish copy module

All user-facing Spanish text lives in `src/lib/copy/es-co.ts` as one typed object. Components and pages import keys from it and tests import the same keys (DRY). This keeps Spanish text out of code files and makes the English-only check simple.

### D4. Test harness: Vitest projects plus Puppeteer Core

`vitest.config.ts` wraps Astro's Vite configuration with `getViteConfig()` and declares three projects:

| Project | Files | Environment | Notes |
|---|---|---|---|
| `unit` | `tests/unit/**/*.test.ts` | node | Pure logic, AAA enforced, coverage on `src/lib/**` |
| `integration` | `tests/integration/**/*.test.ts` | node; `happy-dom` per file via docblock | Astro Container API, build-output scans, DOM controllers |
| `e2e` | `tests/e2e/**/*.test.ts` | node | `globalSetup` starts `astro preview` on port 4322; Chromium through `puppeteer-core` |

E2E details:

- **Browser:** `puppeteer-core` launches the container's Chromium (`/usr/bin/chromium`, overridable with `CHROME_PATH`) with `--no-sandbox`, which is required in unprivileged containers. Nothing is downloaded.
- **Shared helpers:** `tests/helpers/e2e/` provides `openPage(path, viewport)`, `expectNoA11yViolations(page)` (built on `@axe-core/puppeteer` with the WCAG 2.2 A/AA tags) and `expectNoHorizontalOverflow(page)`. Every e2e test reuses them (DRY).
- **Failure evidence:** screenshots of failing e2e tests go to `tests/e2e/.artifacts/`, which is git-ignored.

Scripts:

- `test:e2e` = `astro build && vitest run --project e2e`
- `test` = `vitest run --project unit --project integration`
- `coverage` = `vitest run --project unit --coverage` with thresholds of 90% lines and 85% branches on `src/lib/**`

Alternatives considered:

- Playwright. Rejected by the user.
- Cypress. Downloads its own application, and its WebKit support depends on Playwright.
- WebdriverIO. A second test runner; Vitest everywhere keeps one runner (KISS).

### D5. Convention checks as tests

Checkers are pure functions under `tests/helpers/conventions/`. Each one is unit-tested against fixtures in `tests/fixtures/conventions/` and applied to the whole repository by one test in `tests/unit/conventions/`.

- **`aaa.ts`:** uses the TypeScript compiler API (already a dependency through `@astrojs/check`) to find every `it`/`test` call in `tests/unit/**` and checks the order of the `// Arrange`, `// Act`, `// Assert` comments inside the callback body. `// Act & Assert` is accepted.
- **`english-only.ts`:**
  - Scans the files listed by `git ls-files --cached --others --exclude-standard`.
  - Matches `/[áéíóúüñÁÉÍÓÚÜÑ¿¡]/` and strips Markdown inline code spans and fenced code blocks first.
  - Exempt paths: `src/content/**`, `src/lib/copy/**`, `data/**`, `tests/fixtures/**` and the vendored `.agents/skills/unslop-anything/**`, whose detector scripts contain multilingual patterns.
  - Everything else is scanned, including `openspec/`, so planning artifacts stay English. Spanish UI terms in documentation MUST be written as inline code.
- **`no-tests-in-src.ts`:** fails on any `*.test.ts` or `*.spec.ts` under `src/`.
- **`skills.ts`:**
  - Parses `SKILL.md` frontmatter with `yaml`.
  - Checks the Agent Skills constraints: name pattern `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 64 characters, equal to the directory name; description 1–1024 characters; compatibility at most 500 characters; body at most 500 lines.
- **`agents-md.ts`:** parses `AGENTS.md` and checks:
  - section order;
  - RFC 2119 keyword in each rule line and coverage of the mandatory rule topics;
  - complete glossary rows;
  - `pnpm <script>` references against `package.json` (built-ins ignored: `install`, `dlx`, `exec`, `add`, `run`);
  - architecture-table paths exist;
  - skills index equals the set of directories in `.agents/skills/`.
- **`pinned-versions.ts`:** rejects version ranges in `package.json`.

### D6. Lint, format and type checks

- **Lint:** ESLint flat config in `eslint.config.ts` (loaded through `jiti`) with `typescript-eslint` strict-type-checked and `eslint-plugin-astro`.
- **Format:** Prettier configured in `prettier.config.ts` with `prettier-plugin-astro`.
- **Type check:** `astro check` covers TypeScript in `.astro` files. `tsconfig.json` extends `astro/tsconfigs/strictest` and enables `erasableSyntaxOnly`, so Node 24 can run TypeScript CLIs under `src/tools/` directly (for example `node src/tools/importer/cli.ts`) without a build step.
- **AI-look detector:** `unslop-anything` 4.0.0 is a pinned devDependency. `lint:slop` runs `unslop-anything detect src` and fails on findings (exit code 2).

### D7. `AGENTS.md` content plan

Concise (target under 300 lines), English, RFC 2119, with progressive disclosure: anything long moves into a skill's `references/` file and `AGENTS.md` says when to load it. Planned content:

1. **Overview:** Casa Icaco is a static site of healthy recipes for older Colombian home cooks. Recipes are adapted from MedlinePlus. Built with Astro and TypeScript, deployed to GitHub Pages.
2. **Rules (RFC 2119):**
   - English for code, comments, tests, docs, skills and OpenSpec artifacts. Spanish (es-CO) for UI copy and recipe content. UI copy MUST live in `src/lib/copy/`.
   - TDD red-green-refactor: production code MUST NOT be written without a failing test.
   - Unit tests MUST use AAA markers. DRY, KISS and YAGNI apply.
   - Verification MUST be automated, and tasks MUST NOT contain human-verification steps.
   - Images MUST NOT be AI-generated. Photos MUST come from the recipe's own source page and MUST be optimized with ImageMagick.
   - Commands MUST run in the container. Dependencies MUST be pinned.
   - Tests MUST NOT live in `src/`.
3. **Glossary:** a table with columns English identifier, Spanish label (inline code) and definition. It covers recipe, portion (always one person), ingredient, household measure, step, note and its types, flavor (basic taste, sensation, aroma; main flavors), difficulty (1 easiest to 5 hardest, shown as stars), cooking method, alternative method, equipment, meal type, diet, low-carb, origin, source and provenance, catalog, filter group, cooking mode, lower third, font scale.
4. **Architecture:**
   - a directory table listing only existing paths;
   - the dependency rule: `src/lib` is pure and imports nothing from Astro, the DOM or Node I/O; `src/client` (browser-only) and `src/tools` (Node-only command-line tools) depend on `src/lib`, never the reverse;
   - the data-flow diagram MedlinePlus → importer → `data/` → adaptation → `src/content/` → build → `dist/` → GitHub Pages.
5. **Commands:** a table of purpose and `docker compose run --rm app pnpm <script>`.
6. **Testing:** levels, locations, naming, an AAA example, shared builders and helpers, and the rule that tests never use the network.
7. **Skills:** the index table.
8. **Gotchas:**
   - `src/pages/` file names are public Spanish URLs.
   - Links MUST use the base-aware helper.
   - Photos live in `src/content/`, not `public/`.
   - Chromium needs `--no-sandbox` in the container.
   - Node runs TypeScript natively, so only erasable syntax is allowed (no `enum`, no `namespace`).
   - `localStorage` and `sessionStorage` keys use the `casa-icaco:` prefix.
9. **OpenSpec:** explore → propose → apply → archive; artifacts in English with RFC 2119.

Each later change MUST update the architecture table, glossary, commands and skills index for what it adds. The integrity test makes stale documentation fail the build.

### D8. Skills versioning and vendoring

`.gitignore` keeps ignoring harness state (`.claude/`, `.agents/*`) but adds `!.agents/skills/` so skills are committed and available in CI. The `unslop-anything` skill is vendored with `pnpm dlx unslop-anything@4.0.0 --dir .agents/skills`, run inside the container. Later changes add project-authored skills: `write-casa-icaco-copy`, `apply-design-system`, `adapt-medlineplus-recipe`.

- *Alternative:* a skills directory outside `.agents/`. Rejected: the pi harness discovers `.agents/skills/` automatically.

### D9. CI and deployment

- **`ci.yml`:**
  - Runs on `push` and `pull_request`.
  - Builds the image with `docker/build-push-action`, using the GitHub Actions cache.
  - Runs `docker compose run --rm app pnpm install --frozen-lockfile` and then `docker compose run --rm app pnpm verify`.
  - Uploads `tests/e2e/.artifacts/` when the job fails.
- **`deploy.yml`:**
  - Runs on `push` to `main`.
  - Its verify job reuses the same steps; the `build` job `needs: verify`.
  - It then runs `pnpm build` in the container and uploads `dist/` with `actions/upload-pages-artifact`. A `deploy` job uses `actions/deploy-pages`.
  - Permissions: `pages: write`, `id-token: write`.
- **Workflow tests:** an integration test parses both workflow files with `yaml` and asserts the triggers, the use of `compose`, the `pnpm verify` step and the `needs` and branch conditions.

### D10. OpenSpec project configuration

`openspec/config.yaml` gains a `context` stating that artifacts MUST be written in English with RFC 2119 keywords, that verification MUST be automated, and that the stack is Docker, Astro, TypeScript and Vitest. It also gains `rules.tasks` requiring TDD ordering (failing test task before implementation task), AAA for unit tests, and no human-verification steps.

## Risks / Trade-offs

- **[Chromium sandbox disabled in the container]** → Only the local preview server is loaded, never untrusted sites. This is documented as a gotcha.
- **[ImageMagick binary name differs on Debian]** → The toolchain probe test fails loudly, and the Dockerfile adds the `magick` symlink.
- **[CI time grows with image builds]** → GitHub Actions layer cache through `docker/build-push-action` with `cache-from/cache-to: type=gha`.
- **[English-only check misses Spanish words without accents]** → Accepted heuristic. The copy module and code review by agents cover the rest. The check exists to catch the common case cheaply (KISS).
- **[AAA check is comment-based]** → It enforces structure, not test quality. Combined with coverage thresholds, it is enough to keep tests readable and uniform.
- **[GitHub Pages source must be "GitHub Actions"]** → One-time repository setting, listed under workflow follow-up. The deploy job fails with an explicit Pages error until it is set.
- **[Astro and tooling version churn]** → Exact pins plus a frozen lockfile. Upgrades happen in dedicated changes.

## Migration Plan

1. Merge this change to `main`. CI runs `pnpm verify`, and the deploy workflow publishes the placeholder site.
2. Rollback: revert the merge commit. Pages keeps serving the last successful deployment until the next one.
