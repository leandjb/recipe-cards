import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import { readJpegInfo } from '../../../src/lib/image/jpeg';
import { MAX_PHOTO_BYTES } from '../../../src/lib/image/normalize';
import { normalizePhoto } from '../../../src/tools/importer/photo';

let dir = '';

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'casa-icaco-photo-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

// A deterministic, detailed source image, so the encoder has real work to do.
const generateSource = (name: string, size: string): string => {
  const file = join(dir, name);
  execFileSync('magick', ['-seed', '7', '-size', size, 'plasma:', file]);
  return file;
};

// Inserts an APP1 (EXIF) segment after the start-of-image marker.
const withExif = (file: string): void => {
  const bytes = readFileSync(file);
  const payload = Buffer.from('Exif\0\0casa-icaco-test', 'latin1');
  const length = payload.length + 2;
  const segment = Buffer.concat([Buffer.from([0xff, 0xe1, length >> 8, length & 0xff]), payload]);
  writeFileSync(file, Buffer.concat([bytes.subarray(0, 2), segment, bytes.subarray(2)]));
};

describe('normalizePhoto', () => {
  it('stores a 600 x 315 progressive JPEG of at most 100 KB without metadata', () => {
    // Arrange
    const source = generateSource('source.jpg', '600x315');
    withExif(source);
    const output = join(dir, 'photo.jpg');

    // Act
    const result = normalizePhoto(source, output);

    // Assert
    const bytes = readFileSync(output);
    expect(readJpegInfo(readFileSync(source)).hasApp1).toBe(true);
    expect(readJpegInfo(bytes)).toEqual({
      width: 600,
      height: 315,
      progressive: true,
      hasApp1: false,
      hasApp13: false,
    });
    expect(statSync(output).size).toBeLessThanOrEqual(MAX_PHOTO_BYTES);
    expect(result.sha256).toBe(createHash('sha256').update(bytes).digest('hex'));
  });

  it('crops a larger source of another shape to exactly 600 x 315', () => {
    // Arrange
    const source = generateSource('wide.jpg', '1000x800');
    const output = join(dir, 'photo.jpg');

    // Act
    normalizePhoto(source, output);

    // Assert
    expect(readJpegInfo(readFileSync(output))).toMatchObject({ width: 600, height: 315 });
  });

  it('rejects a source smaller than 600 x 315 and writes no photo', () => {
    // Arrange
    const source = generateSource('thumbnail.jpg', '230x230');
    const output = join(dir, 'photo.jpg');

    // Act
    const normalize = () => normalizePhoto(source, output);

    // Assert
    expect(normalize).toThrow(/230 x 230/);
    expect(existsSync(output)).toBe(false);
  });
});
