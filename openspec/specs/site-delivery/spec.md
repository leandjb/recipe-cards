# site-delivery Specification

## Purpose
Builds Casa Icaco as a static site that works under the GitHub Pages project base path and publishes it from `main` only after every automated quality gate passes.

## Requirements

### Requirement: Static build under the base path

The build SHALL produce static files in `dist/` in which every internal link and asset reference starts with the base path `/recipe-cards/`.

#### Scenario: Internal references prefixed

- **WHEN** the build-output check scans every HTML file in `dist/`
- **THEN** every `href` and `src` that points inside the site starts with `/recipe-cards/`

#### Scenario: External references untouched

- **WHEN** a page links to `https://medlineplus.gov/`
- **THEN** the build output keeps that URL unchanged

### Requirement: Home page available

The site SHALL serve a home page at the base path that returns HTTP status 200.

#### Scenario: Visit the base path

- **WHEN** a browser requests `/recipe-cards/` from the served build
- **THEN** the response status is 200 and the page shows the brand name `Casa Icaco`

### Requirement: Colombian Spanish document language

Every generated HTML page SHALL declare `lang="es-CO"` on its root element.

#### Scenario: Language attribute

- **WHEN** the build-output check reads every HTML file in `dist/`
- **THEN** each root `html` element has `lang="es-CO"`

### Requirement: Centralized user-facing copy

User-facing Spanish text rendered by pages and components SHALL come from the Spanish copy module or from recipe content, never from literals inside components or pages.

#### Scenario: Page title from copy module

- **WHEN** the home page renders its title
- **THEN** the text originates from the Spanish copy module

### Requirement: Gated deployment

The site SHALL be deployed to GitHub Pages only from the `main` branch and only after `pnpm verify` passes for the same commit. A failed verification MUST prevent deployment.

#### Scenario: Successful main build

- **WHEN** a commit on `main` passes `pnpm verify`
- **THEN** the deploy workflow publishes that commit's `dist/` to GitHub Pages

#### Scenario: Failed verification

- **WHEN** `pnpm verify` fails for a commit on `main`
- **THEN** the deploy job does not run

#### Scenario: Other branches

- **WHEN** a commit is pushed to a branch other than `main`
- **THEN** no deployment runs
