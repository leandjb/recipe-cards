import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const publicFile = (name: string): string => join(repoRoot, 'public', name);

const MAX_SHARE_IMAGE_BYTES = 150 * 1024;
const MIN_STANDARD_DEVIATION = 0.01;

const RASTERS = [
  { name: 'favicon-32.png', width: 32, height: 32 },
  { name: 'apple-touch-icon.png', width: 180, height: 180 },
  { name: 'og-default.png', width: 1200, height: 630 },
];

const identify = (file: string, format: string): string =>
  execFileSync('magick', ['identify', '-format', format, file], { encoding: 'utf8' });

describe('generated brand assets', () => {
  it('copies the brand mark byte for byte as the SVG favicon', () => {
    // Arrange
    const mark = readFileSync(join(repoRoot, 'src/assets/brand/mark.svg'));

    // Act
    const favicon = readFileSync(publicFile('favicon.svg'));

    // Assert
    expect(favicon.equals(mark)).toBe(true);
  });

  for (const { name, width, height } of RASTERS) {
    it(`renders ${name} at ${String(width)} by ${String(height)} pixels`, () => {
      // Arrange
      const file = publicFile(name);

      // Act
      const size = identify(file, '%w %h');

      // Assert
      expect(size).toBe(`${String(width)} ${String(height)}`);
    });

    it(`renders ${name} with visible content`, () => {
      // Arrange
      const file = publicFile(name);

      // Act
      const deviation = Number(identify(file, '%[fx:standard_deviation]'));

      // Assert
      expect(deviation).toBeGreaterThan(MIN_STANDARD_DEVIATION);
    });
  }

  it('keeps the default share image at most 150 KB', () => {
    // Arrange
    const file = publicFile('og-default.png');

    // Act
    const bytes = statSync(file).size;

    // Assert
    expect(bytes).toBeLessThanOrEqual(MAX_SHARE_IMAGE_BYTES);
  });
});
