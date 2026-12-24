# AGENTS.md

## Overview

Casa Icaco is a static site of healthy recipes, built with Astro and TypeScript.

## Rules

- English MUST be used for code, comments, tests, documentation, skills and OpenSpec artifacts.
- Spanish (es-CO) MUST be used for UI copy and recipe content, and UI copy MUST live in `src/lib/copy/`.
- Test-driven development MUST be followed: production code MUST NOT be written without a failing test.
- Unit tests MUST use Arrange-Act-Assert (AAA) markers.
- DRY, KISS and YAGNI SHOULD guide every change.
- Verification MUST be automated, and tasks MUST NOT contain human-verification steps.
- Images MUST NOT be AI-generated.
- Commands MUST run inside the project container.

## Glossary

| Identifier | Label | Definition |
|---|---|---|
| recipe | `Receta` | A dish with ingredients and steps. |
| portion | `Porción` | The amount of food for one person. |

## Architecture

| Path | Purpose |
|---|---|
| `src/lib/` | Pure logic with no framework imports. |
| `tests/unit/` | Unit tests. |

## Commands

| Purpose | Command |
|---|---|
| Run unit tests | `docker compose run --rm app pnpm test:unit` |

## Testing

Unit tests live in `tests/unit/` and follow the AAA structure.

## Skills

| Skill | Purpose |
|---|---|
| `valid-skill` | Does the valid thing. |
| `ghost-skill` | Does not exist. |

## Gotchas

- Links MUST use the base-aware helper.

## OpenSpec

Work follows explore, propose, apply and archive, with artifacts written in English.
