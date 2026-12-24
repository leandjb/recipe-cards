// Writes the token reference of the apply-design-system skill from the token source.
// Run with `pnpm design:reference` after changing src/lib/design/tokens.ts.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderTokensReference } from '../../lib/design/reference.ts';
import { compactHeight, themes, tokens } from '../../lib/design/tokens.ts';

export const REFERENCE_PATH = '.agents/skills/apply-design-system/references/tokens.md';

export const renderReference = (): string =>
  renderTokensReference(tokens, { compactHeight }, themes);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL(`../../../${REFERENCE_PATH}`, import.meta.url), renderReference());
}
