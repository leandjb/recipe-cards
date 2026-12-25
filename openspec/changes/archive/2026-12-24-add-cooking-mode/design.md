# Design

## Context

See `proposal.md` for motivation. Available from earlier changes:

- **Design system:** `LowerThird`, `Button`, `Checkbox`, `Note`, `Icon` (`timer`, `plus`, `minus`, `chevron-left`, `chevron-right`, `close`); tokens including the `compact-height` media condition and the 48 px touch minimum.
- **Recipes:** steps with optional `minutes` (1–240), `uses` (ingredient ids) and `note`; notes typed `storage`.
- **Frontend:** `PageLayout`; the safe-area custom properties `--safe-*`; `checklistKey(slug)`; `formatIngredient()` and `formatDuration()`; the recipe page; e2e helpers for audits, overflow, touch targets and one primary action.
- **Browser facts:**
  - the Screen Wake Lock API requires a visible document and is released automatically when the page is hidden; unsupported browsers lack `navigator.wakeLock`;
  - Safari on iPhone cannot lock orientation, so the layout adapts instead;
  - headless Chromium reports zero safe-area insets and may reject wake lock requests.

## Goals / Non-Goals

**Goals:**

- All state logic (stepper, timer, font scale) is pure TypeScript with injected time, fully unit-tested with AAA.
- Browser side effects (wake lock, audio, vibration, storage, history) sit behind small adapters with fakes in `happy-dom` integration tests.
- Layout guarantees for orientation, text size and safe areas are measured by e2e tests with bounding boxes, not by eye.

**Non-Goals:**

- No voice control, multiple simultaneous timers, timers surviving a reload, or swipe gestures (YAGNI).
- No orientation lock: not possible on iPhone, and the layout adapts instead.

## Decisions

### D1. Route and page structure

`src/pages/recetas/[slug]/cocinar.astro` is a Spanish route (the documented exception), generated for every recipe. It uses `BaseLayout` directly, not `PageLayout`: no site header or footer, so the whole viewport serves the task.

It renders every step server-side as `<section class="step" id="paso-N">`:

- heading `Paso N de M`, step text, ingredient checklist for `uses`, optional `Note`;
- then the finish `<section id="fin">`.

Controls that need scripting carry `data-requires-js` and are hidden by a `.no-js` rule. Without JavaScript the page is a readable, large-text list of steps, which meets the fallback requirement (progressive enhancement, KISS).

The recipe page gains the primary `Button` `Empezar a cocinar` right after `RecipeFacts`, so it is visible without scrolling on phones. The `expectAtMostOnePrimaryAction` check still passes.

### D2. Layout

The cooking root is a full-viewport grid (`block-size: 100dvh`), padded with `--safe-top`, `--safe-right`, `--safe-bottom` and `--safe-left` plus `--space-s`.

```
PORTRAIT                                COMPACT-HEIGHT LANDSCAPE
+-------------------------------+       +-----+---------------------------+-----+
| Salir            A-  A+       |       |Salir|                    A-  A+ |     |
+-------------------------------+       +-----+---------------------------+-----+
|                               |       |     |                           |     |
|  step content (scrolls)       |       |  <  |  step content (scrolls)   |  >  |
|                               |       |Ante-|                           |Sigu-|
+-------------------------------+       |rior |                           |iente|
| LOWER THIRD: Paso 3 de 7 | 12:34|      +-----+---------------------------+-----+
+-------------------------------+       |     LOWER THIRD: Paso 3 de 7 | 12:34|
| [ Anterior ]   [ Siguiente  ] |       +-----------------------------------------+
+-------------------------------+
```

- **Portrait areas:** `"top" auto / "content" 1fr / "caption" auto / "nav" auto`.
- **Compact-height areas:** `"top top top" auto / "prev content next" 1fr / "caption caption caption" auto`, with side columns of `minmax(var(--size-touch-min), 6rem)`.
- **Scrolling:** the content area has `overflow-y: auto` and `overscroll-behavior: contain`. Controls never scroll away.
- **Text size:** step text uses `calc(var(--font-size-2) * var(--cooking-scale))`, ingredients and notes use `calc(var(--font-size-1) * var(--cooking-scale))`, and `--cooking-scale` is set on the root by the font-scale controller.
- **Long words:** `overflow-wrap: anywhere` on step text prevents overflow from long Spanish words at 200%.

### D3. Pure state modules in `src/lib/cooking/`

- **`stepper.ts`:** `createStepper(total)` with `go(index)` (clamped), `next()`, `previous()`, `isFirst`, `isLast`, `parseStepFragment(hash, total)` (`#paso-N` → index, defaulting to 0) and `toStepFragment(index)`. It returns new state objects, never mutating.
- **`timer.ts`:** a timer value is `{ durationMs, startedAt, pausedAt?, accumulatedPauseMs }`. Pure functions:
  - `startTimer(durationMs, now)`, `pauseTimer(timer, now)`, `resumeTimer(timer, now)`;
  - `remainingMs(timer, now)`, never negative, frozen while paused;
  - `isFinished(timer, now)`;
  - `formatRemaining(ms)` (`mm:ss`, or `h:mm:ss` from one hour).

  Time always comes from the caller (`Date.now()` in the browser, fixed numbers in tests), which makes drift-free and hidden-tab behavior trivially testable.
- **`font-scale.ts`:** `FONT_SCALE_LEVELS = [1, 1.25, 1.5, 1.75, 2]`, `increase()`, `decrease()`, `canIncrease()`, `canDecrease()`, `parseStoredLevel(value)` (invalid → 1) and `toPercent()`.
- **Storage key:** `fontScaleKey()` in `src/lib/storage/keys.ts` returns `casa-icaco:cooking-font-scale` and uses `localStorage`, because the size preference belongs to the device, unlike the per-recipe checklist.

### D4. Browser controllers in `src/client/cooking/`

| Module | Responsibility |
|---|---|
| `cooking-page.ts` | Composition root: reads the step count, builds the stepper from `location.hash`, wires buttons and keys (ArrowRight/PageDown, ArrowLeft/PageUp; ignored while focus is in a text input), shows one `section`, updates the lower-third label and the `<progress>`, calls `history.replaceState` with the fragment, moves focus to the step heading, removes `.no-js` |
| `font-scale.ts` | Applies `--cooking-scale`, updates the disabled states and the `role="status"` announcement, persists the level |
| `wake-lock.ts` | `createWakeLock({ navigator, document })`: `acquire()` requests `screen` if supported and swallows rejections; listens to `visibilitychange` to re-acquire when visible; `release()` on exit and on finish |
| `timer-view.ts` | Owns the single timer: start buttons per step; confirmation through a native `<dialog>` with `Cambiar temporizador` / `Seguir con el actual`; a 250 ms `setInterval` tick that renders `formatRemaining(remainingMs(timer, Date.now()))`; re-render on `visibilitychange`; on finish calls `alert.ts` |
| `alert.ts` | `createAlert({ audioContextFactory, navigator })`: `play()` schedules three 880 Hz beeps of 200 ms on a Web Audio oscillator when available, calls `navigator.vibrate([300, 150, 300])` when available, and never throws |

Checklist items reuse the recipe page's storage key through `checklistKey(slug)` and the same `ingredient-checklist.ts` module (DRY), so a check made in either place appears in the other.

The audio context is created on the first `Iniciar` tap, a user gesture. Browsers require one before audio can play later.

### D5. Copy

New entries in `src/lib/copy/es-co.ts` under `cooking`:

- **Navigation:** `start` (`Empezar a cocinar`), `stepLabel(n, m)`, `previous`, `next`, `finish`, `exit`, `finishedHeading` (`¡Buen provecho!`), `backToRecipe`.
- **Text size:** `fontSmaller` (`Letra más pequeña`), `fontLarger` (`Letra más grande`), `fontStatus(percent)`.
- **Timer:** `timerStart(minutes)`, `pause`, `resume`, `cancel`, `replaceTimer`, `keepTimer`, `timerDone(minutes)` (singular and plural), `acknowledge` (`Entendido`).

Template entries are functions over numbers, so they stay voice-checked: the copy test calls each with sample values.

### D6. Testing approach

| Level | Coverage |
|---|---|
| Unit | Stepper, timer and font scale with fixed timestamps (AAA, every spec scenario that is pure logic) |
| Integration (`happy-dom`, `vi.useFakeTimers()`) | `cooking-page.ts`, `font-scale.ts`, `wake-lock.ts` (fake `navigator.wakeLock` that resolves, rejects or is absent; fake `visibilitychange`), `timer-view.ts` (countdown, pause and resume, persistence across steps, confirmation dialog, hidden-tab completion, alert called with fakes), `alert.ts` (fake audio context and vibrate; no throw without them) |
| Integration (Container API) | The cooking page markup: sections, `data-requires-js`, noindex, title |
| E2E | Entry point, navigation by click and keyboard, fragment reload, finish and exit, `A+` to 200% with persistence, absence of size controls on other pages, landscape geometry, long-step overflow at 200% on 320 × 568 and 568 × 320, safe-area insets injected through `--safe-*` overrides, no-JavaScript fallback, audits at four viewports, no page errors with wake lock unavailable, timer start and pause states |

Timer completion is covered by the fake-timer integration tests. Waiting real minutes in e2e would be slow and flaky.

The longest step for the overflow test is selected at test time from the built JSON index, never hard-coded.

## Risks / Trade-offs

- **[Wake lock unsupported or refused on some devices]** → Silent degradation, as the spec requires. The step layout still keeps the cook oriented after the screen wakes.
- **[Autoplay policies block the completion sound]** → The audio context is unlocked on the `Iniciar` tap. The visual alert and vibration remain the guaranteed channels, and the alert persists until acknowledged.
- **[`100dvh` support varies on older browsers]** → A `100vh` declaration precedes `100dvh` as a fallback. Older browsers only lose a few pixels behind toolbars.
- **[A 250 ms interval drains battery]** → It runs only while a timer exists. Display derives from timestamps, so the interval can be throttled by the browser without inaccuracy.
- **[Text at 200% makes long steps scroll inside the content area]** → Accepted by design: controls never move, and steps are capped at 300 characters by the recipe schema.
