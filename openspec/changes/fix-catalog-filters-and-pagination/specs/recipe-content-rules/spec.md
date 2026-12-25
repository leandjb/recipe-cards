# Spec Delta

## ADDED Requirements

### Requirement: Appliance mentions need a method

When a step or an alternative mentions `freidora de aire`, `microondas` or `olla a presión`, the recipe MUST list the matching method (`air-fried`, `microwaved` or `pressure-cooked`) in its methods or alternatives. Notes MAY mention an appliance freely.

#### Scenario: Air fryer step without the method

- **WHEN** a step says `Cocine el salmón en la freidora de aire` and neither the methods nor the alternatives contain `air-fried`
- **THEN** the content check fails on that step

#### Scenario: Reheating note

- **WHEN** only a note says `Recaliente en el microondas` and the recipe has no `microwaved` method or alternative
- **THEN** the content check reports no appliance issue

### Requirement: Appliance methods need a mention

When a recipe lists `air-fried`, `microwaved` or `pressure-cooked` in its methods or alternatives, at least one of its text fields MUST mention the matching appliance.

#### Scenario: Air fryer alternative without text

- **WHEN** an alternative uses `air-fried` and no recipe text mentions `freidora de aire`
- **THEN** the content check fails on that alternative

#### Scenario: Consistent recipe

- **WHEN** an alternative uses `air-fried` and its text mentions `freidora de aire`
- **THEN** the content check reports no appliance issue

#### Scenario: Published catalog

- **WHEN** the recipe checker runs on every published recipe
- **THEN** it reports no appliance issue
