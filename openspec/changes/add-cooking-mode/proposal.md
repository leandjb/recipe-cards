# Proposal

## Why

While cooking, an older home cook has busy hands and a phone propped on the counter, often turned sideways. A long recipe page fails in that moment:

- the screen turns off;
- the cook loses the current step;
- the text is too small to read from a distance;
- timing means leaving the page.

The user asked for a full cooking mode: one step per screen, timers, the ingredients of each step, larger text with `A-` / `A+` controls, and a layout that adapts to any screen and orientation without hiding controls behind notches.

## What Changes

- **Entry point:** a single primary button `Empezar a cocinar` on every recipe page, leading to `/recetas/<slug>/cocinar/`.
- **One step per screen:**
  - progress `Paso N de M` in a TV-style lower third, with a progress bar;
  - the step text, the ingredients the step uses (sharing the recipe page checklist state) and the step note;
  - `Anterior` and `Siguiente` buttons, keyboard arrows, the current step kept in the URL so a reload returns to it, an always-visible `Salir`;
  - a finish screen with storage advice.
- **Text size:** `A-` / `A+` controls, only in cooking mode, with five levels from 100% to 200%, remembered on the device.
- **Screen stays awake:** it requests a screen wake lock while cooking, re-acquires it after the tab returns and releases it on exit. Unsupported browsers degrade silently.
- **Responsive layout for any screen and orientation:**
  - portrait puts the controls at the bottom; landscape phones put `Anterior` and `Siguiente` at the left and right edges, under the thumbs;
  - controls never scroll away, and long step text scrolls inside its own area;
  - every control stays outside the safe-area insets.
- **Kitchen timer for steps with minutes:**
  - start, pause, resume and cancel;
  - a countdown that stays visible and accurate across steps and while the tab is hidden;
  - one timer at a time, with confirmation before replacing it;
  - a completion alert with text, sound and vibration where available.
- **Without JavaScript,** the cooking page degrades to a large-text list of all steps.
- **Tests:** pure state machines for the stepper, timer and font scale; DOM controller tests with fake time, audio, vibration and wake lock; e2e flows in portrait and landscape at 200% text.

Depends on all previous changes, especially `add-yaml-recipes` (step `minutes` and `uses`) and `add-frontend-ui` (recipe page, checklist storage, safe-area properties).

## Capabilities

### New Capabilities

- `cooking-mode`: The step-by-step cooking screen: entry point, step presentation, navigation, URL state, finish screen, text-size controls, screen wake lock, responsive and safe-area layout, no-JavaScript fallback.
- `cooking-timer`: The kitchen timer attached to timed steps: controls, countdown accuracy, persistence across steps, single-timer rule and completion alert.

### Modified Capabilities

None. The recipe page entry point is specified within `cooking-mode`.

## Impact

- **New code:**
  - `src/lib/cooking/` (stepper, timer, font scale)
  - `src/components/cooking/`
  - `src/client/cooking/` (stepper view, timer view, font scale, wake lock, alert)
  - `src/pages/recetas/[slug]/cocinar.astro`
- **Modified code:** `src/pages/recetas/[slug]/index.astro` (primary entry button); `src/lib/storage/keys.ts` (font-scale key); `src/lib/copy/es-co.ts`.
- **Tests:** unit, `happy-dom` integration and e2e suites under `tests/`.
- **Documentation:** `AGENTS.md` glossary, architecture and gotchas (wake lock, fake time, landscape layout).
