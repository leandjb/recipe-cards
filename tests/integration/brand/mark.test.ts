import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { palette } from '../../../src/lib/brand/palette';
import { allElements, parseXml, type XmlElement } from '../../helpers/xml';

const markPath = fileURLToPath(new URL('../../../src/assets/brand/mark.svg', import.meta.url));
const readMark = (): XmlElement => parseXml(readFileSync(markPath, 'utf8'));

const PRIMITIVES = new Set(Object.values(palette).map((value) => value.toUpperCase()));
const PAINT_ATTRIBUTES = ['fill', 'stroke'] as const;

describe('brand mark', () => {
  it('is a well-formed SVG with a square viewBox', () => {
    // Arrange
    const root = readMark();

    // Act
    const [minX, minY, width, height] = (root.attributes['viewBox'] ?? '').split(/\s+/).map(Number);

    // Assert
    expect(root.name).toBe('svg');
    expect([minX, minY]).toEqual([0, 0]);
    expect(width).toBeGreaterThan(0);
    expect(width).toBe(height);
  });

  it('has a title element naming the brand', () => {
    // Arrange
    const root = readMark();

    // Act
    const title = root.children.find((element) => element.name === 'title');

    // Assert
    expect(title?.text).toBe('Casa Icaco');
  });

  it('paints only with palette primitives', () => {
    // Arrange
    const elements = allElements(readMark());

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
    const styled = elements.filter((element) => 'style' in element.attributes);

    // Assert
    expect(paints.length).toBeGreaterThan(0);
    expect(outsidePalette).toEqual([]);
    expect(styled).toEqual([]);
  });

  it('draws at most three flat shapes', () => {
    // Arrange
    const SHAPES = new Set(['path', 'circle', 'rect', 'ellipse', 'polygon']);
    const elements = allElements(readMark());

    // Act
    const shapes = elements.filter((element) => SHAPES.has(element.name));

    // Assert
    expect(shapes.length).toBeLessThanOrEqual(3);
  });

  it('uses no gradient, filter or shadow element', () => {
    // Arrange
    const FORBIDDEN = new Set(['linearGradient', 'radialGradient', 'filter', 'feDropShadow']);
    const elements = allElements(readMark());

    // Act
    const forbidden = elements.filter((element) => FORBIDDEN.has(element.name));

    // Assert
    expect(forbidden).toEqual([]);
  });

  it('paints with the espresso, icaco and hoja primitives', () => {
    // Arrange
    const elements = allElements(readMark());

    // Act
    const paints = new Set(
      elements.flatMap((element) =>
        PAINT_ATTRIBUTES.flatMap((name) => {
          const value = element.attributes[name];
          return value === undefined ? [] : [value.toUpperCase()];
        }),
      ),
    );

    // Assert
    expect(paints).toContain(palette.espresso);
    expect(paints).toContain(palette.icaco);
    expect(paints).toContain(palette.hoja);
  });
});
