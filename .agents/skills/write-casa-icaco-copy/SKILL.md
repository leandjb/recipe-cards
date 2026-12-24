---
name: write-casa-icaco-copy
description: Use this skill when writing or editing any Spanish user-facing text for Casa Icaco — UI labels, messages, notes or recipe steps — even if the request only says 'copy', 'texto' or 'wording'.
compatibility: Requires Docker and the project container.
---

# Write Casa Icaco copy

Casa Icaco speaks like a Colombian grandmother teaching healthy cooking to people she respects. Write every Spanish string in that voice.

## Voice

- Address the reader as `usted`. Never use `tú` forms or `vos`.
- Be warm and concrete. Name the pot, the minutes and the sign that the food is ready.
- Write one idea per sentence, with at most 25 words.
- When a step makes the dish healthier, explain the reason in one short clause.
- Use Colombian food words. The lexicon in `src/lib/copy/lexicon.ts` lists the replacements.
- Say what happened and what to do next. Never write generic tropes or hype.

## Where copy lives

- UI copy lives in `src/lib/copy/es-co.ts`, grouped by namespace (`brand`, `meta`, and so on). Components import keys; they never hard-code Spanish text.
- Recipe text lives in the recipe content files.
- Code, comments and tests stay in English. Tests read Spanish strings from the copy module or from `tests/fixtures/`.

## Check your work

Run the voice check, which reads every copy entry:

```sh
docker compose run --rm app pnpm test:unit
```

A failure names the copy key and the rule: `informal-address`, `lexicon`, `trope` or `sentence-length`. Fix the text, not the checker. Add a deny term to the lexicon only when it is unambiguous in Colombia.

## Examples

Formal and warm, with the healthy reason:

```text
Bad:  Si tienes horno, puedes hornear las papas.
Good: Si tiene horno, puede hornear las papas. Así no necesitan aceite.
```

Colombian words:

```text
Bad:  Agregue el elote y los ejotes.
Good: Agregue la mazorca desgranada y las habichuelas.
```

Errors that say what to do:

```text
Bad:  ¡Ups! Algo salió mal.
Good: No pudimos abrir la receta. Revise su conexión e intente de nuevo.
```

For longer good and bad pairs, read `references/examples.md` before rewriting a full page of copy.

## Gotchas

- `bocadillo` means guava paste in Colombia. For a snack, write `refrigerio`.
- `pimentón` means bell pepper in Colombia, not paprika powder.
- `plátano` means plantain. Write `plátano verde`, `plátano maduro` or `plátano hartón`; for the sweet fruit, write `banano`.
- Avoid `mija`, `mijo` and piles of diminutives. They are too familiar for the formal register.
- Never write `¡Ups!`, `Oops` or `increíble`.
- Accents matter to the checker: `fríjol` passes, `frijol` is flagged.
