import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { tokenEntries } from '../../../src/lib/design/css-variables';
import { tokens } from '../../../src/lib/design/tokens';

const indexHtml = fileURLToPath(new URL('../../../dist/index.html', import.meta.url));

// Declarations inside every `:root { ... }` block of the page.
const rootDeclarations = (html: string): string =>
  [...html.matchAll(/:root\s*\{([^}]*)\}/g)].map((match) => match[1] ?? '').join(' ');

describe('design tokens in the built page', () => {
  it('defines every token as a custom property on :root', () => {
    // Arrange
    const declarations = rootDeclarations(readFileSync(indexHtml, 'utf8'));

    // Act
    const missing = tokenEntries(tokens)
      .filter(([name, value]) => !declarations.includes(`${name}: ${value};`))
      .map(([name]) => name);

    // Assert
    expect(declarations.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});
