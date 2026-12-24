import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { copy } from '../../../src/lib/copy/es-co';

const distRoot = fileURLToPath(new URL('../../../dist/', import.meta.url));
const contentRoot = fileURLToPath(new URL('../../../src/content/recipes/', import.meta.url));

const readHome = (): string => readFileSync(join(distRoot, 'index.html'), 'utf8');

// Inner markup of the first element with the given opening tag pattern, up to its closing tag.
const sectionBody = (html: string, opening: RegExp, tag: string): string => {
  const start = opening.exec(html);
  if (start === null) {
    throw new Error(`Element not found: ${opening.source}`);
  }
  const from = start.index + start[0].length;
  const end = html.indexOf(`</${tag}>`, from);
  return html.slice(from, end);
};

const introduction = (html: string): string =>
  sectionBody(html, /<section\b[^>]*\bhome-intro\b[^>]*>/, 'section');

const catalog = (html: string): string =>
  sectionBody(html, /<section\b[^>]*\bid="recetas"[^>]*>/, 'section');

const countMatches = (text: string, pattern: RegExp): number => [...text.matchAll(pattern)].length;

describe('home introduction and catalog anchor', () => {
  it('has one h1 with the slogan, followed by the catalog lead', () => {
    // Arrange
    const html = readHome();

    // Act
    const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
    const h1Text = headings[0]?.[1] ?? '';
    const leadAt = html.indexOf(copy.catalog.lead);
    const h1At = html.indexOf(`>${copy.brand.slogan}<`);

    // Assert
    expect(headings).toHaveLength(1);
    expect(h1Text).toContain(copy.brand.slogan);
    expect(h1At).toBeGreaterThanOrEqual(0);
    expect(leadAt).toBeGreaterThan(h1At);
  });

  it('decorates the introduction with an aria-hidden svg and no raster image', () => {
    // Arrange
    const html = readHome();

    // Act
    const body = introduction(html);
    const svgs = [...body.matchAll(/<svg\b[^>]*>/g)].map((match) => match[0]);

    // Assert
    expect(svgs).toHaveLength(1);
    expect(svgs[0]).toContain('aria-hidden="true"');
    expect(body).not.toMatch(/<img\b/i);
    expect(body).not.toMatch(/<picture\b/i);
  });

  it('wraps the catalog heading, filter form and every card in the recetas section', () => {
    // Arrange
    const html = readHome();
    const recipeCount = readdirSync(contentRoot, { withFileTypes: true }).filter((entry) =>
      entry.isDirectory(),
    ).length;

    // Act
    const body = catalog(html);
    const cards = countMatches(body, /href="\/recipe-cards\/recetas\//g);

    // Assert
    expect(body).toContain(`>${copy.catalog.title}<`);
    expect(body).toMatch(/<h2\b[^>]*id="recetas-title"/);
    expect(body).toMatch(/<form\b/);
    expect(cards).toBe(recipeCount);
  });

  it('marks the Recetas link as the current page', () => {
    // Arrange
    const html = readHome();

    // Act
    const link = /<a\b[^>]*href="\/recipe-cards\/#recetas"[^>]*>/.exec(html)?.[0] ?? '';

    // Assert
    expect(link).toContain('aria-current="page"');
  });
});
