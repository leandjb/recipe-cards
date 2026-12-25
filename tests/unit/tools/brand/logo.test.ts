import { describe, it, expect } from 'vitest';
import { buildLogoSvg, markBody, type LogoInput } from '../../../../src/tools/brand/logo';
import { allElements, parseXml } from '../../../helpers/xml';

const MARK =
  '<path d="M6 30 L32 8 L58 30" fill="none" stroke="#2B231D"/><circle cx="32" cy="44" r="13" fill="#7D3350"/>';
const CASA = { d: 'M0 0 L10 0 L10 -70 L0 -70 Z', width: 40, capHeight: 70 };
const ICACO = { d: 'M0 0 L20 0 L20 -70 L0 -70 Z', width: 60, capHeight: 70 };

const fakeInput = (): LogoInput => ({ mark: MARK, casa: CASA, icaco: ICACO });

describe('markBody', () => {
  it('returns the drawn shapes without the svg element or title', () => {
    // Arrange
    const source =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">\n  <title>Casa Icaco</title>\n  <path d="M6 30" fill="#2B231D"/>\n</svg>\n';

    // Act
    const body = markBody(source);

    // Assert
    expect(body).toBe('<path d="M6 30" fill="#2B231D"/>');
  });
});

describe('buildLogoSvg', () => {
  it('builds a well-formed SVG with a title, no text element and a wide viewBox', () => {
    // Arrange
    const input = fakeInput();

    // Act
    const root = parseXml(buildLogoSvg(input));
    const [, , width = 0, height = 0] = (root.attributes['viewBox'] ?? '').split(/\s+/).map(Number);
    const title = root.children.find((element) => element.name === 'title');
    const texts = allElements(root).filter((element) => element.name === 'text');

    // Assert
    expect(root.name).toBe('svg');
    expect(title?.text).toBe('Casa Icaco');
    expect(texts).toEqual([]);
    expect(width).toBeGreaterThan(height);
  });

  it('fills the Casa paths with espresso and the Icaco paths with icaco', () => {
    // Arrange
    const input = fakeInput();

    // Act
    const root = parseXml(buildLogoSvg(input));
    const paths = allElements(root).filter((element) => element.name === 'path');
    const casa = paths.find((element) => element.attributes['d'] === CASA.d);
    const icaco = paths.find((element) => element.attributes['d'] === ICACO.d);

    // Assert
    expect(casa?.attributes['fill']?.toUpperCase()).toBe('#2B231D');
    expect(icaco?.attributes['fill']?.toUpperCase()).toBe('#7D3350');
  });

  it('includes the mark once, to the left of the wordmark', () => {
    // Arrange
    const input = fakeInput();

    // Act
    const svg = buildLogoSvg(input);
    const markCount = svg.split(MARK).length - 1;

    // Assert
    expect(markCount).toBe(1);
    expect(svg.indexOf(MARK)).toBeLessThan(svg.indexOf(`d="${CASA.d}"`));
  });

  it('gives byte-identical output for the same input', () => {
    // Arrange
    const first = fakeInput();
    const second = fakeInput();

    // Act
    const a = buildLogoSvg(first);
    const b = buildLogoSvg(second);

    // Assert
    expect(a).toBe(b);
  });
});
