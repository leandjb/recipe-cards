import { describe, it, expect } from 'vitest';
import { allElements, parseXml } from '../../helpers/xml';

describe('parseXml', () => {
  it('parses nested elements, attributes and text', () => {
    // Arrange
    const source =
      '<?xml version="1.0"?>\n<!-- mark --><svg viewBox="0 0 64 64"><title>Name</title><circle r=\'4\'/></svg>\n';

    // Act
    const root = parseXml(source);

    // Assert
    expect(root.name).toBe('svg');
    expect(root.attributes).toEqual({ viewBox: '0 0 64 64' });
    expect(allElements(root).map((element) => element.name)).toEqual(['svg', 'title', 'circle']);
    expect(root.children[0]?.text).toBe('Name');
    expect(root.children[1]?.attributes).toEqual({ r: '4' });
  });

  const malformed: readonly { readonly name: string; readonly source: string }[] = [
    { name: 'an unclosed element', source: '<svg><g></svg>' },
    { name: 'a mismatched closing tag', source: '<svg></g>' },
    { name: 'a missing closing tag', source: '<svg>' },
    { name: 'an unquoted attribute', source: '<svg width=24></svg>' },
    { name: 'a duplicate attribute', source: '<svg a="1" a="2"></svg>' },
    { name: 'two root elements', source: '<svg></svg><svg></svg>' },
    { name: 'text outside the root', source: 'text<svg></svg>' },
    { name: 'trailing text', source: '<svg></svg>text' },
    { name: 'a stray angle bracket', source: '<svg>a > b</svg>' },
    { name: 'an unterminated tag', source: '<svg></svg><g' },
    { name: 'attributes on a closing tag', source: '<svg></svg a="1">' },
    { name: 'an empty document', source: '   ' },
  ];

  for (const { name, source } of malformed) {
    it(`rejects ${name}`, () => {
      // Arrange
      const input = source;

      // Act
      const parse = (): unknown => parseXml(input);

      // Assert
      expect(parse).toThrow();
    });
  }
});
