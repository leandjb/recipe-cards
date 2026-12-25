# development-environment Specification

## Purpose
Provides one reproducible, containerized toolchain in which every project command runs, locally and in CI, so that the host machine needs nothing but Docker and results never depend on host-installed tools.

## Requirements

### Requirement: Docker is the only host prerequisite

Every project command (install, development server, build, lint, type check, tests, importers, image optimization) SHALL run inside the project container. The host MUST NOT need Node.js, pnpm, Chromium or ImageMagick.

#### Scenario: Full verification with only Docker

- **WHEN** a machine with only Docker Engine and Docker Compose runs `docker compose run --rm app pnpm verify` on a fresh clone
- **THEN** the command completes without installing any tool on the host

### Requirement: Toolchain versions

The project container SHALL provide Node.js major version 24, the pnpm version declared in the `packageManager` field of `package.json`, Chromium, ImageMagick major version 7 invokable as `magick`, and git.

#### Scenario: Toolchain probe

- **WHEN** the toolchain probe test runs inside the container
- **THEN** it reports Node.js 24.x, the declared pnpm version, an available Chromium executable and ImageMagick 7.x through `magick -version`

### Requirement: Same image locally and in CI

Local commands and CI jobs SHALL build the container from the same `Dockerfile` and run the same `pnpm` scripts.

#### Scenario: CI uses the project image

- **WHEN** the CI workflow definition is checked
- **THEN** every verification step runs through the project `compose.yaml` service built from the repository `Dockerfile`

### Requirement: Host file ownership

Files created by the container inside the bind-mounted workspace SHALL be owned by the host user ID and group ID, defaulting to 1000:1000 when none is provided.

#### Scenario: File created in container

- **WHEN** a container command writes a new file in the workspace
- **THEN** the file's numeric owner and group equal the host user's IDs

### Requirement: Development server access

The `dev` service SHALL serve the site with live reload at `http://localhost:4321/recipe-cards/` on the host.

#### Scenario: Developer opens the site

- **WHEN** `docker compose up dev` is running
- **THEN** an HTTP GET to `http://localhost:4321/recipe-cards/` from the host returns status 200

### Requirement: Reproducible dependencies

Dependencies SHALL be pinned to exact versions and installed from the committed lockfile. Installation in CI MUST fail when the lockfile does not match `package.json`.

#### Scenario: Out-of-date lockfile

- **WHEN** `package.json` changes without updating `pnpm-lock.yaml` and CI installs dependencies
- **THEN** installation fails with a frozen-lockfile error

#### Scenario: Exact versions

- **WHEN** the dependency pinning check reads `package.json`
- **THEN** no dependency version uses a range operator such as `^`, `~`, `>` or `*`
