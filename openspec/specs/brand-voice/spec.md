# brand-voice Specification

## Purpose
Makes every piece of Spanish text on Casa Icaco sound like a Colombian grandmother teaching healthy cooking: formal `usted`, warm, short and in Colombian vocabulary. Every rule that can be checked by a machine is enforced automatically.

## Requirements

### Requirement: Formal address

User-facing copy and recipe text SHALL address the reader with the formal `usted`. They MUST NOT contain informal second-person markers. The minimum deny-list is `tú`, `tu`, `tus`, `ti`, `contigo`, `te`, `tienes`, `puedes`, `quieres`, `debes`, `necesitas`, `sabes`, `estás`, `eres`, `vas`, `haces`, matched as whole words regardless of case.

#### Scenario: Informal marker detected

- **WHEN** the voice check reads `Si tienes horno, puedes hornearlo`
- **THEN** it reports violations for `tienes` and `puedes`

#### Scenario: Formal text accepted

- **WHEN** the voice check reads `Si tiene horno, puede hornearlo`
- **THEN** it reports no violation

### Requirement: Colombian lexicon

User-facing copy and recipe text SHALL use Colombian food vocabulary. The voice check MUST flag each term in the lexicon deny-list and suggest its Colombian replacement, for example `calabacita` → `calabacín`, `cacahuate` → `maní`, `chícharo` → `arveja`, `ejote` → `habichuela`, `elote` → `mazorca`, `betabel` → `remolacha`, `jitomate` → `tomate`, `camote` → `batata`, `pimiento morrón` → `pimentón`, `frijol` → `fríjol`, `bocadillo` (snack) → `refrigerio`.

#### Scenario: Non-Colombian term

- **WHEN** the voice check reads `Agregue el elote desgranado`
- **THEN** it reports `elote` and suggests `mazorca`

#### Scenario: Plantain stays allowed

- **WHEN** the voice check reads `plátano maduro` or `plátano verde`
- **THEN** it reports no violation

#### Scenario: Banana meaning flagged

- **WHEN** the voice check reads `un plátano en rodajas`
- **THEN** it reports `plátano` and suggests `banano`

### Requirement: No generic error tropes

User-facing copy SHALL NOT contain generic error or hype phrases. The minimum deny-list is `ups`, `oops`, `algo salió mal`, `¡wow!`, `increíble`.

#### Scenario: Trope detected

- **WHEN** the voice check reads `¡Ups! Algo salió mal`
- **THEN** it reports violations for `ups` and `algo salió mal`

### Requirement: Short sentences

Each sentence of user-facing copy and recipe text SHALL contain at most 25 words.

#### Scenario: Long sentence

- **WHEN** the voice check reads a sentence of 26 words
- **THEN** it reports a sentence-length violation with the word count

### Requirement: Voice checks run on all copy

The automated test suite SHALL run the voice check on every string of the Spanish copy module. It MUST fail when any string has a violation.

#### Scenario: Copy entry with violation

- **WHEN** a copy module entry contains `¿Quieres cocinar?`
- **THEN** the copy voice test fails and names the entry key and the violation

### Requirement: Voice guide for agents

The repository SHALL provide the project skill `write-casa-icaco-copy` explaining the voice, the lexicon, examples and gotchas. It MUST be listed in the `AGENTS.md` skills index.

#### Scenario: Skill discoverable

- **WHEN** the skills conformance and `AGENTS.md` integrity checks run
- **THEN** both find `write-casa-icaco-copy` and report no violation
