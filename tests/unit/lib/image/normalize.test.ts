import { describe, it, expect } from 'vitest';
import {
  buildNormalizeArgs,
  MAX_PHOTO_BYTES,
  PHOTO_HEIGHT,
  PHOTO_WIDTH,
  QUALITY_STEPS,
} from '../../../../src/lib/image/normalize';

describe('buildNormalizeArgs', () => {
  it('builds the pinned ImageMagick argument list at quality 82 by default', () => {
    // Arrange
    const expected = [
      'in.jpg',
      '-auto-orient',
      '-strip',
      '-colorspace',
      'sRGB',
      '-resize',
      '600x315^',
      '-gravity',
      'center',
      '-extent',
      '600x315',
      '-sampling-factor',
      '4:2:0',
      '-interlace',
      'JPEG',
      '-quality',
      '82',
      'out.jpg',
    ];

    // Act
    const args = buildNormalizeArgs('in.jpg', 'out.jpg');

    // Assert
    expect(args).toEqual(expected);
  });

  it('uses the given quality', () => {
    // Arrange
    const quality = 70;

    // Act
    const args = buildNormalizeArgs('in.jpg', 'out.jpg', quality);

    // Assert
    expect(args.slice(-3)).toEqual(['-quality', '70', 'out.jpg']);
  });

  it('defines the photo constraints and quality steps down by 6 to a floor of 64', () => {
    // Arrange
    const expected = { width: 600, height: 315, maxBytes: 100 * 1024, steps: [82, 76, 70, 64] };

    // Act
    const actual = {
      width: PHOTO_WIDTH,
      height: PHOTO_HEIGHT,
      maxBytes: MAX_PHOTO_BYTES,
      steps: QUALITY_STEPS,
    };

    // Assert
    expect(actual).toEqual(expected);
  });
});
