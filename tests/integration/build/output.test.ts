import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';

const BASE_PATH = '/recipe-cards/';
const distRoot = fileURLToPath(new URL('../../../dist/', import.meta.url));

const EXTERNAL_URL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;
const FRAGMENT = /^#/;

const distFiles = (extension: string): string[] =>
  readdirSync(distRoot, { recursive: true })
    .map(String)
    .filter((name) => name.endsWith(extension))
    .map((name) => join(distRoot, name));

const htmlFiles = (): string[] => distFiles('.html');

// HTML and CSS text of the build, where inline and bundled styles can declare fonts.
const stylesheetSources = (): string[] =>
  [...distFiles('.html'), ...distFiles('.css')].map((file) => readFileSync(file, 'utf8'));

const FONT_FAMILIES = ['Fraunces Variable', 'Atkinson Hyperlegible Next Variable'];
const THIRD_PARTY_FONT_HOSTS = /fonts\.googleapis\.com|fonts\.gstatic\.com/;

interface FontFace {
  readonly family: string;
  readonly display: string;
  readonly urls: string[];
}

const fontFaces = (source: string): FontFace[] =>
  [...source.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((match) => {
    const body = match[1] ?? '';
    return {
      family: /font-family:\s*['"]?([^;'"]+)/.exec(body)?.[1]?.trim() ?? '',
      display: /font-display:\s*([\w-]+)/.exec(body)?.[1] ?? '',
      urls: [...body.matchAll(/url\(\s*['"]?([^'")]+)/g)].map((url) => url[1] ?? ''),
    };
  });

const readHtml = (file: string): string => readFileSync(file, 'utf8');

// Values of href and src attributes. Regex is enough for the generated static markup.
const urlAttributes = (html: string): string[] =>
  [...html.matchAll(/\b(?:href|src)="([^"]*)"/g)].map((match) => match[1] ?? '');

describe('static build output', () => {
  it('builds recipe metadata and hero attributes for the representative recipe page', () => {
    // Arrange
    const recipeFile = join(distRoot, 'recetas/pollo-con-mole/index.html');
    const html = readFileSync(recipeFile, 'utf8');

    // Act
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1];
    const ogImage = html.match(/<meta\b[^>]*property="og:image"[^>]*content="([^"]+)"/i)?.[1];
    const ogType = html.match(/<meta\b[^>]*property="og:type"[^>]*content="([^"]+)"/i)?.[1];
    const hero = html.match(/<img\b([^>]*)fetchpriority="high"([^>]*)>/i);

    // Assert
    expect(title).toBe('Pollo con mole · Casa Icaco');
    expect(description).toContain('Pollo tierno');
    expect(ogImage).toMatch(/^https:\/\/leandjb\.github\.io\/recipe-cards\/.*\.jpg(?:\?|$)/u);
    expect(ogType).toBe('article');
    if (hero === null) {
      throw new Error('Recipe hero image not found');
    }
    const heroAttributes = `${hero[1] ?? ''}${hero[2] ?? ''}`;
    expect(heroAttributes).not.toMatch(/\bloading=["']lazy["']/i);
  });

  it('keeps the home card image budget within three eager images and 600px renditions', () => {
    // Arrange
    const home = readHtml(join(distRoot, 'index.html'));
    const images = [...home.matchAll(/<img\b([^>]*)>/gi)].map((match) => match[1] ?? '');

    // Act
    const eager = images.filter((attributes) => /\bloading="eager"/i.test(attributes));
    const lazy = images.filter((attributes) => /\bloading="lazy"/i.test(attributes));
    const missingDimensions = images.filter(
      (attributes) => !/\bwidth="[^"]+"/i.test(attributes) || !/\bheight="[^"]+"/i.test(attributes),
    );
    const oversized = images.flatMap((attributes) => {
      const match = /\bsrcset="([^"]+)"/i.exec(attributes);
      if (match?.[1] === undefined) {
        return [];
      }
      return match[1]
        .split(',')
        .map((candidate) => Number(/(\d+)w$/i.exec(candidate.trim())?.[1] ?? 0))
        .filter((width) => width > 600);
    });

    // Assert
    expect(eager).toHaveLength(3);
    expect(lazy).toHaveLength(images.length - 3);
    expect(missingDimensions).toEqual([]);
    expect(oversized).toEqual([]);
  });

  it('defines safe-area variables with env fallbacks', () => {
    // Arrange
    const sources = stylesheetSources();

    // Act
    const combined = sources.join('\n');

    // Assert
    for (const side of ['left', 'right', 'top', 'bottom']) {
      expect(combined).toContain(`--safe-${side}:`);
      expect(combined).toMatch(new RegExp(`env\\(safe-area-inset-${side},\\s*0px\\)`));
    }
  });

  it('declares lang="es-CO" on the root element of every HTML page', () => {
    // Arrange
    const files = htmlFiles();

    // Act
    const missing = files.filter((file) => !/<html\b[^>]*\blang="es-CO"/i.test(readHtml(file)));

    // Assert
    expect(files.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });

  it('prefixes every internal href and src with /recipe-cards/', () => {
    // Arrange
    const internal = htmlFiles().flatMap((file) =>
      urlAttributes(readHtml(file))
        .filter((url) => !EXTERNAL_URL.test(url) && !FRAGMENT.test(url))
        .map((url) => ({ file, url })),
    );

    // Act
    const unprefixed = internal.filter(({ url }) => !url.startsWith(BASE_PATH));

    // Assert
    expect(unprefixed).toEqual([]);
  });

  it('declares @font-face rules for both brand families with swap display', () => {
    // Arrange
    const faces = stylesheetSources().flatMap(fontFaces);

    // Act
    const families = FONT_FAMILIES.filter((family) =>
      faces.some((face) => face.family === family && face.display === 'swap'),
    );

    // Assert
    expect(families).toEqual(FONT_FAMILIES);
  });

  it('serves every brand font file from the site origin under /recipe-cards/', () => {
    // Arrange
    const faces = stylesheetSources()
      .flatMap(fontFaces)
      .filter((face) => FONT_FAMILIES.includes(face.family));

    // Act
    const foreign = faces.flatMap((face) => face.urls).filter((url) => !url.startsWith(BASE_PATH));

    // Assert
    expect(faces.length).toBeGreaterThan(0);
    expect(foreign).toEqual([]);
  });

  it('references no third-party font host', () => {
    // Arrange
    const sources = stylesheetSources();

    // Act
    const thirdParty = sources.filter((source) => THIRD_PARTY_FONT_HOSTS.test(source));

    // Assert
    expect(thirdParty).toEqual([]);
  });

  it('declares no Passion One font face, because the lockup is outlined at build time', () => {
    // Arrange
    const faces = stylesheetSources().flatMap(fontFaces);

    // Act
    const passionOne = faces.filter(
      (face) =>
        /passion one/i.test(face.family) || face.urls.some((url) => /passion-one/i.test(url)),
    );

    // Assert
    expect(passionOne).toEqual([]);
  });

  it('keeps external URLs unchanged', () => {
    // Arrange
    const external = htmlFiles().flatMap((file) =>
      urlAttributes(readHtml(file)).filter((url) => EXTERNAL_URL.test(url)),
    );

    // Act
    const rewritten = external.filter((url) => url.startsWith(BASE_PATH));

    // Assert
    expect(rewritten).toEqual([]);
  });
});
