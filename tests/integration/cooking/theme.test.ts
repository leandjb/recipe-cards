import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';

const distPage = (path: string): string =>
  fileURLToPath(new URL(`../../../dist/${path}`, import.meta.url));

// The opening <html> tag of a built page.
const htmlTag = (html: string): string => html.match(/<html[^>]*>/)?.[0] ?? '';

describe('cooking theme in the built pages', () => {
  it('marks the cooking page with the solarized-light theme', () => {
    // Arrange
    const html = readFileSync(distPage('recetas/aderezo-ranch/cocinar/index.html'), 'utf8');

    // Act
    const tag = htmlTag(html);

    // Assert
    expect(tag).toContain('data-theme="solarized-light"');
  });

  it('leaves the home page without a theme attribute', () => {
    // Arrange
    const html = readFileSync(distPage('index.html'), 'utf8');

    // Act
    const tag = htmlTag(html);

    // Assert
    expect(tag).not.toContain('data-theme');
  });

  it('leaves a recipe page without a theme attribute', () => {
    // Arrange
    const html = readFileSync(distPage('recetas/aderezo-ranch/index.html'), 'utf8');

    // Act
    const tag = htmlTag(html);

    // Assert
    expect(tag).not.toContain('data-theme');
  });
});
