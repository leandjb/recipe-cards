import { describe, it, expect } from 'vitest';
import {
  brandRasters,
  faviconArgs,
  logoRasterArgs,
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

  it('rasterizes the mark at 32 and 140 pixels and the lockup at 840 pixels wide for the share image', () => {
    // Arrange
    const rasters = brandRasters('public');

    // Act
    const sizes = rasters.map(({ file, source, size }) => [file, source, size]);

    // Assert
    expect(sizes).toEqual([
      ['public/favicon-32.png', 'mark', 32],
      ['public/apple-touch-icon.png', 'mark', 140],
      ['public/og-default.png', 'logo', 840],
    ]);
  });

  it('rasterizes the lockup at the requested width', () => {
    // Arrange
    const logo = 'src/assets/brand/logo.svg';

    // Act
    const args = logoRasterArgs(logo, 840);

    // Assert
    expect(args).toEqual(['--width', '840', logo]);
  });
});
