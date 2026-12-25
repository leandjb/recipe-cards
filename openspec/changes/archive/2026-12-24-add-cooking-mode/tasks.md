# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason; the next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act`, `// Assert` with fixed timestamps (never the real clock). E2E tests MUST reuse `tests/helpers/e2e/` and select recipes from the built JSON index.

## 1. Pure state modules

- [x] 1.1 Red: write unit tests for `src/lib/cooking/stepper.ts` (clamped `go`, `next` and `previous` at the bounds, `isFirst`/`isLast`, `parseStepFragment('#paso-4', 7)` → index 3, `#paso-99` and empty hash → 0, `toStepFragment(3)` → `#paso-4`, no mutation of the previous state); verify they fail
- [x] 1.2 Green: implement the stepper; verify the tests from 1.1 pass
- [x] 1.3 Red: write unit tests for `src/lib/cooking/timer.ts` (remaining time after 10 s of a 1-minute timer is 50 000 ms; pause for 30 s then resume keeps 50 000 ms; `isFinished` at and after the duration; remaining never negative; `formatRemaining` gives `00:50`, `30:00` and `1:05:00`); verify they fail
- [x] 1.4 Green: implement the timer functions; verify the tests from 1.3 pass
- [x] 1.5 Red: write unit tests for `src/lib/cooking/font-scale.ts` (the five levels, bounds on increase and decrease, `parseStoredLevel` for valid, invalid and missing values, `toPercent`) and for `fontScaleKey()`; verify they fail
- [x] 1.6 Green: implement the font scale module and the storage key; verify the tests from 1.5 pass and `pnpm coverage` keeps the thresholds

## 2. Copy

- [x] 2.1 Red: extend `tests/unit/copy/voice-of-copy.test.ts` so that every function-valued copy entry is called with sample numbers (1, 2, 30, 125) and voice-checked; add assertions for the singular `¡Listo! Pasó 1 minuto` and plural `¡Listo! Pasaron 30 minutos`; verify they fail
- [x] 2.2 Green: add the `cooking` copy entries from design D5; verify the tests from 2.1 pass

## 3. Cooking page markup and entry point

- [x] 3.1 Red: write Container API tests for the cooking page components (one `section.step` per step with heading `Paso N de M`, text, checklist items only for `uses`, optional note; the finish section with `¡Buen provecho!`, the storage notes and the `Volver a la receta` primary button; `data-requires-js` on navigation, timer and size controls; title `Cocinando: <title> · Casa Icaco`; `noindex`) and an integration test asserting that the recipe page now has exactly one primary button, `Empezar a cocinar`, linking to `cocinar/`; verify they fail
- [x] 3.2 Green: implement `src/components/cooking/` and `src/pages/recetas/[slug]/cocinar.astro` per design D1 and D2, and add the entry button to the recipe page; verify the tests from 3.1 pass

## 4. Browser controllers

- [x] 4.1 Red: write `happy-dom` integration tests for `src/client/cooking/cooking-page.ts` (initial step from the fragment; Next, Previous, ArrowRight, ArrowLeft, PageDown, PageUp; `Anterior` disabled on step 1; `Terminar` on the last step opens the finish section; lower-third label and progress value; `history.replaceState` with `#paso-N`; focus on the step heading; `.no-js` removed; shared checklist state with the recipe page key); verify they fail
- [x] 4.2 Green: implement `cooking-page.ts`; verify the tests from 4.1 pass
- [x] 4.3 Red: write `happy-dom` integration tests for `font-scale.ts` (applies `--cooking-scale`, announces `Tamaño de letra: <n>%`, disables at the bounds, persists in `localStorage` and restores) and `wake-lock.ts` (acquire when supported; no throw and no console error when absent or rejected; re-acquire on `visibilitychange` to visible; release on exit and finish); verify they fail
- [x] 4.4 Green: implement both controllers; verify the tests from 4.3 pass
- [x] 4.5 Red: write `happy-dom` integration tests with `vi.useFakeTimers()` for `timer-view.ts` and `alert.ts`:
  - `Iniciar <n> minutos` only on timed steps;
  - countdown text after advancing time;
  - pause, resume and cancel;
  - countdown stays visible across steps;
  - the confirmation dialog: `Seguir con el actual` keeps the timer and `Cambiar temporizador` replaces it;
  - completion after a simulated hidden period shows the assertive alert text;
  - `Entendido` removes the alert and the timer;
  - fake audio context receives three beeps and fake `vibrate` receives `[300, 150, 300]`;
  - no throw when audio and vibration are missing.

  Verify they fail.
- [x] 4.6 Green: implement `timer-view.ts` and `alert.ts`; verify the tests from 4.5 pass

## 5. End-to-end flows and layout guarantees

- [x] 5.1 Red: write `tests/e2e/cooking.test.ts`:
  - entry from the recipe page opens step 1;
  - Next/Previous by click and ArrowRight/ArrowLeft;
  - reload on step 4 stays on step 4 and `#paso-99` opens step 1;
  - `Terminar` shows the finish screen; `Salir` and `Volver a la receta` return to the recipe;
  - `A+` four times reaches 200% and disables `A+`, and the level persists for another recipe;
  - no size controls on the home and recipe pages;
  - starting a timer shows a countdown that changes after two seconds and survives moving to the next step; `Pausar` freezes it;
  - no page errors while wake lock is unavailable;
  - with JavaScript disabled, all steps are listed and no script-only control is visible.

  Verify it fails before section 4 is wired into the page, then passes.
- [x] 5.2 Red: write `tests/e2e/cooking-layout.test.ts`:
  - at 844 × 390, `Anterior` lies entirely left of the content box and `Siguiente` entirely right of it;
  - in portrait, both lie below the content box;
  - the longest step of the index at 200% on 320 × 568 and 568 × 320 has no horizontal overflow and every control fully inside the viewport;
  - with 44 px `--safe-*` overrides (left and right at 844 × 390, top and bottom at 390 × 844), no control intersects an inset band;
  - the accessibility, touch-target, overflow and one-primary-action audits pass at 320 × 568, 390 × 844, 844 × 390 and 1024 × 768.

  Verify it fails if the layout rules from design D2 are missing, then passes once they are in place.

## 6. Documentation and gate

- [x] 6.1 Update `AGENTS.md`:
  - glossary rows: cooking mode, step fragment, font scale level, kitchen timer, wake lock, completion alert;
  - architecture rows: `src/lib/cooking/`, `src/components/cooking/`, `src/client/cooking/`;
  - gotchas: inject time into timer logic and never read the clock in `src/lib`; wake lock is released automatically when hidden; the audio context must be created on a user gesture; the cooking page uses `BaseLayout`, not `PageLayout`.

  Verify the `AGENTS.md` integrity test passes.
- [x] 6.2 Run the full gate, including the AI-look detector over the cooking components; verify `docker compose run --rm app pnpm verify` exits 0

## Workflow follow-up

- Archive this change after it is merged.
