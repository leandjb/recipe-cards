import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { palette } from '../../../src/lib/brand/palette';
import { allElements, parseXml, type XmlElement } from '../../helpers/xml';

const sourcePath = fileURLToPath(new URL('../../../src/assets/brand/logo.svg', import.meta.url));
const publicPath = fileURLToPath(new URL('../../../public/logo.svg', import.meta.url));
const readLogo = (): XmlElement => parseXml(readFileSync(sourcePath, 'utf8'));

const PRIMITIVES = new Set(Object.values(palette).map((value) => value.toUpperCase()));
const PAINT_ATTRIBUTES = ['fill', 'stroke'] as const;

describe('logo lockup', () => {
  it('is a well-formed SVG with a title reading Casa Icaco', () => {
    // Arrange
    const root = readLogo();

    // Act
    const title = root.children.find((element) => element.name === 'title');

    // Assert
    expect(root.name).toBe('svg');
    expect(title?.text).toBe('Casa Icaco');
  });

  it('has a viewBox wider than tall and no text element', () => {
    // Arrange
    const root = readLogo();

    // Act
    const [, , width = 0, height = 0] = (root.attributes['viewBox'] ?? '').split(/\s+/).map(Number);
    const texts = allElements(root).filter((element) => element.name === 'text');

    // Assert
    expect(width).toBeGreaterThan(height);
    expect(texts).toEqual([]);
  });

  it('paints only with palette primitives', () => {
    // Arrange
    const elements = allElements(readLogo());

    // Act
    const paints = elements.flatMap((element) =>
      PAINT_ATTRIBUTES.flatMap((name) => {
        const value = element.attributes[name];
        return value === undefined ? [] : [value];
      }),
    );
    const outsidePalette = paints.filter(
      (value) => value !== 'none' && !PRIMITIVES.has(value.toUpperCase()),
    );

    // Assert
    expect(paints.length).toBeGreaterThan(0);
    expect(outsidePalette).toEqual([]);
  });

  it('is copied byte for byte to public/logo.svg', () => {
    // Arrange
    const source = readFileSync(sourcePath);

    // Act
    const copy = readFileSync(publicPath);

    // Assert
    expect(copy.equals(source)).toBe(true);
  });
});
