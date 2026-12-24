import { describe, it, expect } from 'vitest';
import { collectCopyEntries } from '../../helpers/copy';

describe('collectCopyEntries', () => {
  it('flattens nested objects into dotted keys', () => {
    // Arrange
    const copy = { brand: { name: 'Name', slogan: 'Slogan' }, lead: 'Lead' };

    // Act
    const entries = collectCopyEntries(copy);

    // Assert
    expect(entries).toEqual([
      ['brand.name', 'Name'],
      ['brand.slogan', 'Slogan'],
      ['lead', 'Lead'],
    ]);
  });

  it('indexes array items and skips non-string leaves', () => {
    // Arrange
    const copy = { steps: ['One', 'Two'], count: 2, missing: null };

    // Act
    const entries = collectCopyEntries(copy);

    // Assert
    expect(entries).toEqual([
      ['steps.0', 'One'],
      ['steps.1', 'Two'],
    ]);
  });
});
