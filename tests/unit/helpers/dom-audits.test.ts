// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  findFocusRingProblems,
  findSmallTouchTargets,
  findVisiblePrimaryActions,
  hexToRgb,
} from '../../helpers/e2e/dom-audits';

const FOCUS_RGB = 'rgb(43, 35, 29)';

const loadFixture = (name: string): void => {
  // Under happy-dom, import.meta.url is not a file URL, so fixtures resolve from the project root.
  const html = readFileSync(resolve('tests/fixtures/e2e-audits', name), 'utf8');
  document.documentElement.innerHTML = html.replace(
    /^<!doctype html>\s*<html[^>]*>|<\/html>\s*$/gi,
    '',
  );
};

// happy-dom has no layout engine, so element boxes come from `data-box="<width>x<height>"`.
const stubLayout = (): void => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const [width = 0, height = 0] = (this.getAttribute('data-box') ?? '0x0').split('x').map(Number);
    return { x: 0, y: 0, top: 0, left: 0, right: width, bottom: height, width, height } as DOMRect;
  });
};

describe('findSmallTouchTargets', () => {
  beforeEach(() => {
    stubLayout();
    loadFixture('touch-targets.html');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports every visible target smaller than 48 x 48 in document order', () => {
    // Arrange
    const minimum = 48;

    // Act
    const small = findSmallTouchTargets(document, minimum);

    // Assert
    expect(small.map((entry) => entry.split(' ')[0])).toEqual([
      'a#small-link',
      'button#small-button',
      'summary#small-summary',
      'div#small-role',
      'label#small-label',
      'a#list-only-link',
    ]);
  });

  it('exempts links inside running text and hidden elements', () => {
    // Arrange
    const minimum = 48;

    // Act
    const small = findSmallTouchTargets(document, minimum).join('\n');

    // Assert
    expect(small).not.toContain('inline-link');
    expect(small).not.toContain('hidden-button');
  });

  it('reports the measured size of each target', () => {
    // Arrange
    const minimum = 48;

    // Act
    const small = findSmallTouchTargets(document, minimum);

    // Assert
    expect(small).toContain('button#small-button "Cerrar" 40x40');
  });
});

describe('findVisiblePrimaryActions', () => {
  beforeEach(() => {
    stubLayout();
    loadFixture('primary-actions.html');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists every visible primary button and ignores hidden ones', () => {
    // Arrange
    const root = document;

    // Act
    const primary = findVisiblePrimaryActions(root);

    // Assert
    expect(primary).toEqual(['a "Empezar a cocinar"', 'button "Guardar"']);
  });
});

describe('findFocusRingProblems', () => {
  beforeEach(() => {
    loadFixture('focus-ring.html');
  });

  it('accepts a 3 px outline in the focus color with a positive offset', () => {
    // Arrange
    const element = document.getElementById('good');

    // Act
    const problems = element === null ? ['missing'] : findFocusRingProblems(element, FOCUS_RGB);

    // Assert
    expect(problems).toEqual([]);
  });

  it.each([
    ['thin', 'width'],
    ['wrong-color', 'color'],
    ['none', 'style'],
  ])('reports the %s outline by its %s', (id, property) => {
    // Arrange
    const element = document.getElementById(id);

    // Act
    const problems = element === null ? [] : findFocusRingProblems(element, FOCUS_RGB);

    // Assert
    expect(problems.join('\n')).toContain(property);
  });

  it('reports a missing offset', () => {
    // Arrange
    const element = document.getElementById('none');

    // Act
    const problems = element === null ? [] : findFocusRingProblems(element, FOCUS_RGB);

    // Assert
    expect(problems.join('\n')).toContain('offset');
  });
});

describe('hexToRgb', () => {
  it('converts a token hex color to the computed rgb() form', () => {
    // Arrange
    const hex = '#2B231D';

    // Act
    const rgb = hexToRgb(hex);

    // Assert
    expect(rgb).toBe(FOCUS_RGB);
  });
});
