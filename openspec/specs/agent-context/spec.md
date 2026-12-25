# agent-context Specification

## Purpose
Gives every AI agent that works on Casa Icaco the same normative rules, domain vocabulary, architecture map and on-demand skills, so that every change follows one set of conventions without human briefing.

## Requirements

### Requirement: Root agent instructions file

The repository SHALL contain an `AGENTS.md` file at its root. The file MUST be written in English and MUST pass the English-only source check.

#### Scenario: Agent context is present

- **WHEN** the agent-context integrity check runs on the repository
- **THEN** it finds `AGENTS.md` at the repository root
- **AND** the English-only source check reports no violation for `AGENTS.md`

#### Scenario: Agent context is missing

- **WHEN** `AGENTS.md` is deleted and the integrity check runs
- **THEN** the check fails and names the missing file

### Requirement: Mandatory sections

`AGENTS.md` SHALL contain these level-2 sections, in this order: `Overview`, `Rules`, `Glossary`, `Architecture`, `Commands`, `Testing`, `Skills`, `Gotchas`, `OpenSpec`.

#### Scenario: All sections present

- **WHEN** the integrity check parses `AGENTS.md`
- **THEN** it finds every mandatory section in the required order

#### Scenario: Section missing

- **WHEN** the `Glossary` section is removed and the integrity check runs
- **THEN** the check fails and names the `Glossary` section

### Requirement: Normative rules use RFC 2119 keywords

The `Rules` section SHALL state each rule with an RFC 2119 keyword (MUST, MUST NOT, SHOULD, SHOULD NOT, MAY). It MUST cover these topics: English for code, comments, tests and documentation; Spanish (Colombia) for user-facing copy and recipe content; test-driven development; Arrange-Act-Assert unit tests; DRY; KISS; YAGNI; automated verification only; no AI-generated images; commands run in the container.

#### Scenario: Rule topics covered

- **WHEN** the integrity check reads the `Rules` section
- **THEN** it finds at least one RFC 2119 keyword in every rule line
- **AND** it finds every mandatory rule topic

#### Scenario: Rule without keyword

- **WHEN** a rule line in the `Rules` section contains no RFC 2119 keyword
- **THEN** the integrity check fails and quotes the offending line

### Requirement: Glossary of common definitions

The `Glossary` section SHALL define each domain term with its English code identifier, its Spanish user-facing label in inline code, and a one-sentence definition.

#### Scenario: Complete glossary entry

- **WHEN** the integrity check reads the glossary table
- **THEN** every row has a non-empty English identifier, Spanish label and definition

#### Scenario: Incomplete glossary entry

- **WHEN** a glossary row has an empty definition
- **THEN** the integrity check fails and names the term

### Requirement: Documented commands exist

Every `pnpm <script>` reference in `AGENTS.md` SHALL name a script defined in `package.json`, except pnpm built-in commands. Commands MUST be documented as invocations inside the project container.

#### Scenario: Unknown script referenced

- **WHEN** `AGENTS.md` mentions `pnpm test:nothing` and no such script exists
- **THEN** the integrity check fails and names `test:nothing`

#### Scenario: Known scripts referenced

- **WHEN** every referenced script exists in `package.json`
- **THEN** the command check passes

### Requirement: Architecture map matches the repository

Every repository path listed in the `Architecture` section's directory table SHALL exist. The table MUST list only paths that exist when the change that adds them is complete.

#### Scenario: Listed directory missing

- **WHEN** the architecture table lists `src/client/` and that directory does not exist
- **THEN** the integrity check fails and names `src/client/`

### Requirement: Skills location and versioning

Project skills SHALL live at `.agents/skills/<skill-name>/SKILL.md` and SHALL be tracked by version control. Version control MUST NOT ignore files under `.agents/skills/`.

#### Scenario: Skill files are not ignored

- **WHEN** version control is asked whether `.agents/skills/<any-skill>/SKILL.md` is ignored
- **THEN** it reports the file as not ignored

### Requirement: Skills conform to the Agent Skills specification

Every `SKILL.md` SHALL have YAML frontmatter where `name` is 1–64 characters of lowercase letters, digits and single hyphens, does not start or end with a hyphen, and equals its parent directory name; `description` is 1–1024 characters; `compatibility`, when present, is 1–500 characters. The body MUST NOT exceed 500 lines.

#### Scenario: Valid skill

- **WHEN** the skills conformance check runs on a skill whose frontmatter and body meet every constraint
- **THEN** the check reports no violation for that skill

#### Scenario: Name does not match directory

- **WHEN** a skill in directory `adapt-recipe` declares `name: adapt-recipes`
- **THEN** the check fails and names the mismatch

#### Scenario: Description too long

- **WHEN** a skill description exceeds 1024 characters
- **THEN** the check fails and reports the actual length

#### Scenario: Invalid name characters

- **WHEN** a skill declares `name: Adapt--Recipe`
- **THEN** the check fails for the uppercase letters and the consecutive hyphens

### Requirement: Skills index

The `Skills` section SHALL list every skill directory under `.agents/skills/` with its name and a one-line purpose, and MUST NOT list skills that do not exist.

#### Scenario: Unlisted skill

- **WHEN** a new skill directory is added without an index entry
- **THEN** the integrity check fails and names the unlisted skill

#### Scenario: Stale index entry

- **WHEN** the index lists a skill whose directory does not exist
- **THEN** the integrity check fails and names the stale entry

### Requirement: Design review skill available

The repository SHALL provide the `unslop-anything` skill at version 4.0.0 under `.agents/skills/unslop-anything/`, so agents can review user interfaces for AI-generated patterns.

#### Scenario: Design review skill installed

- **WHEN** the skills conformance check runs
- **THEN** it finds `.agents/skills/unslop-anything/SKILL.md` with `name: unslop-anything`
