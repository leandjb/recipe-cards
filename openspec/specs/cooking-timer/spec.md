# cooking-timer Specification

## Purpose
Lets the cook time a step without leaving the recipe: a simple, accurate kitchen timer that keeps counting while the cook moves between steps and that announces clearly when the time is up.

## Requirements

### Requirement: Timer offer on timed steps

A cooking step with `minutes` SHALL show the secondary button `Iniciar <n> minutos`. Steps without `minutes` MUST NOT show timer controls.

#### Scenario: Timed step

- **WHEN** a step with 30 minutes is shown
- **THEN** the button `Iniciar 30 minutos` is visible

#### Scenario: Untimed step

- **WHEN** a step without minutes is shown and no timer is running
- **THEN** no timer control is visible

### Requirement: Countdown display

A running timer SHALL show its remaining time as `mm:ss` (or `h:mm:ss` from one hour) inside the lower third, and MUST derive the remaining time from wall-clock timestamps so that it does not drift.

#### Scenario: Remaining time after ten seconds

- **WHEN** a 1-minute timer has been running for 10 seconds
- **THEN** the lower third shows `00:50`

### Requirement: Pause, resume and cancel

A running timer SHALL offer `Pausar` and `Cancelar`. A paused timer MUST offer `Reanudar` and `Cancelar`, and MUST NOT lose time while paused. Cancel MUST remove the timer.

#### Scenario: Pause keeps the remaining time

- **WHEN** a timer with 50 seconds left is paused for 30 seconds and resumed
- **THEN** it shows `00:50` right after resuming

### Requirement: Timer persists across steps

A running or paused timer SHALL stay visible and keep its state when the cook moves to other steps. It MUST be removed when the cook exits cooking mode or reaches the finish screen.

#### Scenario: Next step while timing

- **WHEN** a timer is running on step 3 and the cook moves to step 4
- **THEN** the countdown remains visible and keeps counting

### Requirement: One timer at a time

At most one timer SHALL exist. Starting a timer while another one exists MUST ask for confirmation with the choices `Cambiar temporizador` and `Seguir con el actual`, and only `Cambiar temporizador` replaces it.

#### Scenario: Keep the current timer

- **WHEN** a timer runs and the user starts another step's timer and chooses `Seguir con el actual`
- **THEN** the original timer continues unchanged

### Requirement: Hidden tab accuracy

When the page is hidden and becomes visible again, the timer SHALL show the remaining time computed from the elapsed wall-clock time. If the time ran out while hidden, it MUST show the completion alert immediately.

#### Scenario: Time ran out in the background

- **WHEN** a 1-minute timer starts, the page is hidden for 2 minutes and then shown
- **THEN** the completion alert is displayed

### Requirement: Completion alert

When a timer reaches zero, the lower third SHALL show `¡Listo! Pasaron <n> minutos` (singular: `¡Listo! Pasó 1 minuto`) in an assertive live region with the button `Entendido`. Where available, the page MUST also play a short sound and trigger a vibration. The alert MUST stay visible until `Entendido` is activated.

#### Scenario: Timer finishes

- **WHEN** a 1-minute timer reaches zero
- **THEN** the alert reads `¡Listo! Pasó 1 minuto`
- **AND** a sound is played and a vibration is requested when supported

#### Scenario: Timer of several minutes

- **WHEN** a 30-minute timer reaches zero
- **THEN** the alert reads `¡Listo! Pasaron 30 minutos`

#### Scenario: Acknowledge

- **WHEN** the user activates `Entendido`
- **THEN** the alert and the timer are removed
