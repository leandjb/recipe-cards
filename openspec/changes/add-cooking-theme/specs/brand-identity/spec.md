# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Single light theme`
- TO: `### Requirement: Light themes only`

## MODIFIED Requirements

### Requirement: Light themes only

The site SHALL render only light themes and declare `color-scheme: light` on every page. Pages without a theme MUST use the brand colors. The page background MUST NOT change when the operating system prefers a dark color scheme.

#### Scenario: Dark preference ignored

- **WHEN** the home page renders with `prefers-color-scheme: dark` emulated
- **THEN** the computed page background color is #FAF6EF

#### Scenario: Dark preference ignored in cooking mode

- **WHEN** a cooking page renders with `prefers-color-scheme: dark` emulated
- **THEN** the computed page background color is #FDF6E3
