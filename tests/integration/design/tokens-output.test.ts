import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { tokenEntries } from '../../../src/lib/design/css-variables';
import { themes, tokens } from '../../../src/lib/design/tokens';

const indexHtml = fileURLToPath(new URL('../../../dist/index.html', import.meta.url));

// Declarations inside every `:root { ... }` block of the page.
const rootDeclarations = (html: string): string =>
  [...html.matchAll(/:root\s*\{([^}]*)\}/g)].map((match) => match[1] ?? '').join(' ');

// Declarations inside the `solarized-light` theme block of the page.
const solarizedDeclarations = (html: string): string => {
  const selector = ":root[data-theme='solarized-light'], [data-theme='solarized-light']";
  const start = html.indexOf(selector);
  if (start === -1) {
    return '';
  }
  const end = html.indexOf('}', start);
  return html.slice(start, end);
};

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

  it('emits the solarized-light theme block with every theme color', () => {
    // Arrange
    const html = readFileSync(indexHtml, 'utf8');
    const block = solarizedDeclarations(html);

    // Act
    const missing = tokenEntries({ color: themes['solarized-light'].color })
      .filter(([name, value]) => !block.includes(`${name}: ${value};`))
      .map(([name]) => name);

    // Assert
    expect(block.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});
