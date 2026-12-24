import { describe, it, expect } from 'vitest';
import { contrastRatio, relativeLuminance } from '../../../../src/lib/color/contrast';

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    // Arrange
    const black = '#000000';
    const white = '#FFFFFF';

    // Act
    const luminances = [relativeLuminance(black), relativeLuminance(white)];

    // Assert
    expect(luminances).toEqual([0, 1]);
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    // Arrange
    const foreground = '#000000';
    const background = '#FFFFFF';

    // Act
    const ratio = contrastRatio(foreground, background);

    // Assert
    expect(ratio).toBe(21);
  });

  it('is 1 for identical colors', () => {
    // Arrange
    const color = '#7D3350';

    // Act
    const ratio = contrastRatio(color, color);

    // Assert
    expect(ratio).toBe(1);
  });

  it('does not depend on the argument order', () => {
    // Arrange
    const dark = '#2B231D';
    const light = '#FAF6EF';

    // Act
    const ratios = [contrastRatio(dark, light), contrastRatio(light, dark)];

    // Assert
    expect(ratios[0]).toBe(ratios[1]);
  });

  it('accepts 3-digit and lowercase hex values', () => {
    // Arrange
    const short = '#fff';
    const long = '#FFFFFF';

    // Act
    const ratio = contrastRatio(short, '#000');

    // Assert
    expect(ratio).toBe(contrastRatio(long, '#000000'));
  });

  it('throws for an invalid hex value', () => {
    // Arrange
    const invalid = 'red';

    // Act
    const compute = (): number => contrastRatio(invalid, '#FFFFFF');

    // Assert
    expect(compute).toThrow(/red/);
  });
});
