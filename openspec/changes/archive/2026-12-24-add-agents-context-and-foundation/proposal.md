# Proposal

## Why

The repository contains no code, no agent context and no toolchain. Every later change (branding, design system, YAML recipes, frontend UI/UX, cooking mode) depends on a shared domain vocabulary, a documented architecture and an automated pipeline that lets AI agents practice test-driven development (TDD) with no human verification. Writing `AGENTS.md` first fixes the rules and the vocabulary before any feature code exists, and the minimal toolchain makes every rule in it executable and checkable.

## What Changes

- Add a root `AGENTS.md`, written in English with RFC 2119 keywords, that follows the agentskills.io guidance on progressive disclosure: overview, normative rules, glossary of common definitions, architecture map, commands, testing conventions, skills index, gotchas and the OpenSpec workflow.
- Version the project skills: stop ignoring `.agents/skills/` in `.gitignore`, vendor the `unslop-anything` skill pinned to 4.0.0, and validate every skill against the Agent Skills specification.
- Add a containerized toolchain (`Dockerfile`, `compose.yaml`) that ships Node.js 24, pnpm, Chromium and ImageMagick 7. The host needs only Docker.
- Add an Astro + TypeScript static-site skeleton that builds for GitHub Pages under the `/recipe-cards/` base path, with a `es-CO` placeholder home page and a central Spanish copy module.
- Add the test harness in a dedicated `tests/` folder (`unit/`, `integration/`, `e2e/`, `fixtures/`, `helpers/`): Vitest projects, end-to-end tests in headless Chromium inside the container, an automated accessibility audit, and coverage thresholds for pure logic.
- Add convention checks that enforce the rules: AAA structure in unit tests, English-only sources outside content and copy, Agent Skills conformance, and `AGENTS.md` integrity (sections, commands, paths, skills index).
- Add one quality gate, `pnpm verify`, that runs format, lint, type checks, the AI-look detector and every test level.
- Add GitHub Actions workflows: CI runs `pnpm verify` in the same container image on every push and pull request, and deploy publishes `dist/` to GitHub Pages from `main` only after verification passes.
- Configure OpenSpec so that all artifacts are written in English with RFC 2119 keywords, TDD task ordering and no human-verification steps.
- Move `@fission-ai/openspec` from `dependencies` to `devDependencies` and pin every dependency to an exact version.

## Capabilities

### New Capabilities

- `agent-context`: The `AGENTS.md` contract and the project skills: required content, rules, glossary, architecture map, skills location, versioning and Agent Skills conformance.
- `development-environment`: The containerized toolchain every command runs in, locally and in CI, with only Docker on the host.
- `quality-gates`: Test levels, conventions (AAA, English-only), coverage, accessibility audit and the single `verify` gate enforced in CI.
- `site-delivery`: Static build for the GitHub Pages base path, document language, and gated deployment from `main`.

### Modified Capabilities

None. The project has no existing specs.

## Impact

- **New files:** `AGENTS.md`, `Dockerfile`, `compose.yaml`, `.dockerignore`, `astro.config.ts`, `vitest.config.ts`, `tsconfig.json`, `eslint.config.ts`, `prettier.config.ts`, `.npmrc`, `src/` skeleton, `tests/` tree, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `.agents/skills/unslop-anything/`.
- **Modified files:** `package.json`, `pnpm-lock.yaml`, `.gitignore`, `openspec/config.yaml`.
- **Dependencies (exact versions):** astro, typescript, @astrojs/check, vitest, @vitest/coverage-v8, happy-dom, puppeteer-core, @axe-core/puppeteer, yaml, eslint, typescript-eslint, eslint-plugin-astro, jiti, prettier, prettier-plugin-astro, unslop-anything.
- **External systems:** GitHub Actions; GitHub Pages must use "GitHub Actions" as its source (one-time repository setting, listed as a workflow follow-up).
- **Downstream changes:** `add-branding`, `add-design-system`, `add-yaml-recipes`, `add-frontend-ui` and `add-cooking-mode` depend on this change and extend `AGENTS.md` and the skills index.
