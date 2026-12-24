import { describe, it, expect } from 'vitest';
import { palette } from '../../../../src/lib/brand/palette';
import { contrastRatio } from '../../../../src/lib/color/contrast';

const AAA_TEXT = 7;
const WHITE = '#FFFFFF';

describe('brand palette', () => {
  it('defines exactly the six primitives with their values', () => {
    // Arrange
    const expected = {
      icaco: '#7D3350',
      harina: '#FAF6EF',
      lino: '#F1E9DC',
      espresso: '#2B231D',
      nuez: '#54483F',
      hoja: '#4E6535',
    };

    // Act
    const actual = { ...palette };

    // Assert
    expect(actual).toEqual(expected);
  });

  it('is frozen', () => {
    // Arrange
    const record = palette;

    // Act
    const frozen = Object.isFrozen(record);

    // Assert
    expect(frozen).toBe(true);
  });

  it('reaches at least 7:1 for every required text pairing', () => {
    // Arrange
    const pairings = [
      { name: 'espresso on harina', foreground: palette.espresso, background: palette.harina },
      { name: 'nuez on harina', foreground: palette.nuez, background: palette.harina },
      { name: 'icaco on harina', foreground: palette.icaco, background: palette.harina },
      { name: 'white on icaco', foreground: WHITE, background: palette.icaco },
      { name: 'espresso on lino', foreground: palette.espresso, background: palette.lino },
      { name: 'nuez on lino', foreground: palette.nuez, background: palette.lino },
    ];

    // Act
    const failing = pairings
      .map(({ name, foreground, background }) => ({
        name,
        ratio: contrastRatio(foreground, background),
      }))
      .filter(({ ratio }) => ratio < AAA_TEXT)
      .map(({ name, ratio }) => `${name}: ${ratio.toFixed(2)}:1`);

    // Assert
    expect(failing).toEqual([]);
  });
});
