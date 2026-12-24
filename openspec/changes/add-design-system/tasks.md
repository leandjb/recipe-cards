# Tasks

All commands run as `docker compose run --rm app <command>`. A "red" task MUST end with the new tests failing for the expected reason; the next "green" task MUST make them pass without editing the tests. Unit tests MUST use `// Arrange`, `// Act`, `// Assert` and shared helpers from `tests/helpers/`.

## 1. Domain catalogs

- [ ] 1.1 Red: write unit tests for `src/lib/domain/difficulty.ts` (levels 1–5 in order; `difficultyLabelKey` for each level; throws for 0, 6 and 2.5), `note-types.ts` (five ids in order, each with an icon name), `equipment.ts` (six ids) and `cooking-methods.ts` (twelve ids, icon names, every equipment reference valid, `no-cook` needing none); verify they fail
- [ ] 1.2 Green: implement the four catalogs and add their Spanish labels to `src/lib/copy/es-co.ts`; verify the tests from 1.1 pass and the copy voice test still passes

## 2. Tokens

- [ ] 2.1 Red: write unit tests for `src/lib/design/tokens.ts` covering every scenario of the `design-tokens` spec (text roles ≥ 7:1 on `page` and `surface`, `on-accent` ≥ 7:1, non-text roles ≥ 3:1, note backgrounds and borders for every note type with distinct borders, font sizes ≥ 1.125rem with a 1.25rem base, size tokens, `compact-height` matching 844 × 390 and not 390 × 844); verify they fail
- [ ] 2.2 Green: implement the tokens from design D1 on top of the brand palette; verify the tests from 2.1 pass
- [ ] 2.3 Red: write unit tests for `toCssVariables()` (nested keys become kebab-case properties, values are preserved, output is deterministic); verify they fail
- [ ] 2.4 Green: implement `src/lib/design/css-variables.ts` and `src/components/ui/DesignTokens.astro`, and render it in `BaseLayout.astro`; verify the unit tests pass and an integration test on `dist/index.html` finds every expected custom property on `:root`

## 3. Global styles and convention checks

- [ ] 3.1 Add `src/styles/global.css` per design D5 and import it in `BaseLayout.astro`; verify `pnpm build` succeeds and `pnpm test:e2e` still passes
- [ ] 3.2 Red: write fixture-based unit tests for `tests/helpers/conventions/raw-values.ts`, `accent-usage.ts` and `no-emoji.ts` (each flagged case and each exempt path from design D6); verify they fail
- [ ] 3.3 Green: implement the three checkers and add repository-wide tests in `tests/unit/conventions/`; verify `pnpm test:unit` passes on the repository

## 4. Icons

- [ ] 4.1 Red: write `tests/integration/design/icons.test.ts` asserting that every catalog icon name (methods, notes, UI icons from design D4) has a file in `src/assets/icons/`, and that each file has `viewBox="0 0 24 24"`, draws with `currentColor`, contains no hard-coded color and no `script`; verify it fails
- [ ] 4.2 Green: draw the icon set per design D4; verify the test from 4.1 passes
- [ ] 4.3 Red: write Container API tests for `Icon.astro` (decorative icon gets `aria-hidden="true"`; labeled icon gets `role="img"` and `aria-label`; unknown name throws); verify they fail
- [ ] 4.4 Green: implement `Icon.astro`; verify the tests from 4.3 pass

## 5. Components

- [ ] 5.1 Red: write Container API tests for `Button.astro` (primary link with `href`, secondary `button type="button"`, disabled state, `button--primary` class only on primary, visible label required)
- [ ] 5.2 Green: implement `Button.astro`; verify the tests from 5.1 pass
- [ ] 5.3 Red: write Container API tests for `CheckboxChip.astro` and `Checkbox.astro` (native checkbox inside its `label`, `name` and `value` forwarded, `checked` attribute forwarded, check icon present)
- [ ] 5.4 Green: implement both components; verify the tests from 5.3 pass
- [ ] 5.5 Red: write Container API tests for `Note.astro` (each of the five types renders `role="note"`, its Spanish label from copy, its icon and the slot content; an unknown type throws)
- [ ] 5.6 Green: implement `Note.astro`; verify the tests from 5.5 pass
- [ ] 5.7 Red: write Container API tests for `DifficultyRating.astro` (levels 1–5 render the right number of filled stars, the visible word and the accessible sentence `Dificultad: <n> de 5, <word>`; levels 0 and 6 throw) and `CookingMethod.astro` (all twelve methods render an icon and their label)
- [ ] 5.8 Green: implement both components; verify the tests from 5.7 pass
- [ ] 5.9 Red: write Container API tests for `LowerThird.astro` (accent band element, label slot, actions slot)
- [ ] 5.10 Green: implement `LowerThird.astro`; verify the tests from 5.9 pass and `pnpm test:unit` (accent and raw-values conventions) stays green

## 6. Style guide page and e2e audits

- [ ] 6.1 Red: write unit tests (pure DOM helpers run against fixture HTML) for the e2e helpers `expectTouchTargets`, `expectFocusRing` and `expectAtMostOnePrimaryAction` in `tests/helpers/e2e/`; verify they fail
- [ ] 6.2 Green: implement the three helpers; verify the tests from 6.1 pass
- [ ] 6.3 Red: write `tests/integration/design/style-guide.test.ts` (noindex meta; every color, font-size and space token shown once; five notes; five difficulty levels; twelve methods; one entry per icon file; both button variants enabled and disabled) and `tests/e2e/style-guide.test.ts` (status 200; at 390 × 844 and 1280 × 800: no accessibility violations, touch targets, no horizontal overflow, focus ring on a button; reduced-motion emulation gives zero transition durations); verify they fail
- [ ] 6.4 Green: implement `src/pages/guia-de-estilo.astro` with copy from `copy.styleGuide`; verify `pnpm test:integration && pnpm test:e2e` passes
- [ ] 6.5 Add `expectAtMostOnePrimaryAction` to `tests/e2e/home.test.ts`; verify it passes

## 7. Agent guidance and documentation

- [ ] 7.1 Write `.agents/skills/apply-design-system/SKILL.md` per design D9 and generate `references/tokens.md`; add `tests/integration/design/skill-reference.test.ts` asserting that the reference table matches the token source; verify it passes along with the skills conformance and English-only tests
- [ ] 7.2 Update `AGENTS.md`: glossary rows (design token, color role, note type, difficulty level, cooking method, lower third, touch target, compact height), architecture rows (`src/lib/design/`, `src/lib/domain/`, `src/components/ui/`, `src/assets/icons/`, `src/styles/`), and the skills index entry for `apply-design-system`; verify the `AGENTS.md` integrity test passes
- [ ] 7.3 Run the full gate, including the AI-look detector over the new components; verify `docker compose run --rm app pnpm verify` exits 0

## Workflow follow-up

- Archive this change after it is merged.
