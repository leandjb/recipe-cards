import { describe, it, expect } from 'vitest';
import {
  brandRasters,
  faviconArgs,
  markRasterArgs,
  shareImageArgs,
  touchIconArgs,
} from '../../../../src/tools/brand/assets';

describe('brand asset command arguments', () => {
  it('rasterizes the mark with rsvg-convert at an exact square size', () => {
    // Arrange
    const mark = 'src/assets/brand/mark.svg';

    // Act
    const args = markRasterArgs(mark, 140);

    // Assert
    expect(args).toEqual(['--width', '140', '--height', '140', '--keep-aspect-ratio', mark]);
  });

  it('keeps the 32 pixel favicon transparent', () => {
    // Arrange
    const output = 'public/favicon-32.png';

    // Act
    const args = faviconArgs(output);

    // Assert
    expect(args).toEqual(['png:-', '-strip', output]);
  });

  it('centers the mark on a 180 pixel harina touch icon', () => {
    // Arrange
    const output = 'public/apple-touch-icon.png';

    // Act
    const args = touchIconArgs(output);

    // Assert
    expect(args).toEqual([
      'png:-',
      '-background',
      '#FAF6EF',
      '-gravity',
      'center',
      '-extent',
      '180x180',
      '-flatten',
      '-strip',
      output,
    ]);
  });

  it('centers the mark on a 1200 by 630 harina share image', () => {
    // Arrange
    const output = 'public/og-default.png';

    // Act
    const args = shareImageArgs(output);

    // Assert
    expect(args).toEqual([
      'png:-',
      '-background',
      '#FAF6EF',
      '-gravity',
      'center',
      '-extent',
      '1200x630',
      '-flatten',
      '-strip',
      '-quality',
      '90',
      output,
    ]);
  });

  it('renders the mark at 32, 140 and 360 pixels for the three rasters', () => {
    // Arrange
    const rasters = brandRasters('public');

    // Act
    const sizes = rasters.map(({ file, markSize }) => [file, markSize]);

    // Assert
    expect(sizes).toEqual([
      ['public/favicon-32.png', 32],
      ['public/apple-touch-icon.png', 140],
      ['public/og-default.png', 360],
    ]);
  });
});
