import { describe, it, expect } from 'vitest';
import { serializeSnapshot } from '../../../../src/tools/importer/snapshot';
import { buildSnapshot } from '../../../helpers/builders/snapshot';

describe('serializeSnapshot', () => {
  it('sorts keys, indents with two spaces and ends with a newline', () => {
    // Arrange
    const snapshot = buildSnapshot();

    // Act
    const text = serializeSnapshot(snapshot);

    // Assert
    const keys = Object.keys(JSON.parse(text) as object);
    expect(keys).toEqual([...keys].sort());
    expect(text).toMatch(/^\{\n {2}"author": /);
    expect(text.endsWith('}\n')).toBe(true);
  });

  it('gives identical output for identical input in any key order', () => {
    // Arrange
    const snapshot = buildSnapshot();
    const reversed = Object.fromEntries(Object.entries(snapshot).reverse()) as typeof snapshot;

    // Act
    const texts = [serializeSnapshot(snapshot), serializeSnapshot(reversed)];

    // Assert
    expect(texts[0]).toBe(texts[1]);
  });

  it('keeps every field value', () => {
    // Arrange
    const snapshot = buildSnapshot({ carbohydratesPerServingGrams: null });

    // Act
    const parsed: unknown = JSON.parse(serializeSnapshot(snapshot));

    // Assert
    expect(parsed).toEqual(snapshot);
  });
});
