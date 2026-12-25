# Spec Delta

## MODIFIED Requirements

### Requirement: Color roles with AAA text contrast

The tokens SHALL define the color roles `page`, `surface`, `text`, `text-muted`, `accent`, `on-accent`, `border`, `focus` and `rating`. In the base tokens and in every theme, text roles (`text`, `text-muted`, `accent`) MUST reach at least 7:1 on `page` and `surface`, and `on-accent` MUST reach at least 7:1 on `accent`.

#### Scenario: Text contrast verified

- **WHEN** the token contrast test computes every text role pairing
- **THEN** every ratio is at least 7:1

#### Scenario: Text contrast verified for every theme

- **WHEN** the token contrast test computes every text role pairing of each theme
- **THEN** every ratio is at least 7:1
- **AND** a failure names the theme and the pairing

### Requirement: Non-text contrast

The `border`, `focus` and `rating` roles SHALL each reach at least 3:1 against `page` and `surface`, in the base tokens and in every theme.

#### Scenario: Control boundaries visible

- **WHEN** the token contrast test computes the non-text pairings
- **THEN** every ratio is at least 3:1

#### Scenario: Control boundaries visible in every theme

- **WHEN** the token contrast test computes the non-text pairings of each theme
- **THEN** every ratio is at least 3:1

### Requirement: Note color variants

The tokens SHALL define a background and a border color for each note type: `important`, `grandma-secret`, `substitution`, `food-safety`, `storage`. In the base tokens and in every theme, the `text` role MUST reach at least 7:1 on every note background, each note border MUST reach at least 3:1 on its background and on `page`, and no two note types MAY share a border color.

#### Scenario: Every note type covered

- **WHEN** the token test enumerates the note types of the domain catalog
- **THEN** each one has a background and border token meeting the contrast rules
- **AND** all border colors are distinct

#### Scenario: Every note type covered in every theme

- **WHEN** the token test enumerates the note types for each theme
- **THEN** each one has a background and border meeting the contrast rules with that theme's `text` and `page`
- **AND** all border colors within the theme are distinct
