import { describe, it, expect } from 'vitest';
import { readJpegInfo } from '../../../../src/lib/image/jpeg';
import { buildJpeg } from '../../../helpers/builders/jpeg';

describe('readJpegInfo', () => {
  it('reads the dimensions of a baseline frame', () => {
    // Arrange
    const bytes = buildJpeg({ sof: 0xc0, width: 600, height: 315 });

    // Act
    const info = readJpegInfo(bytes);

    // Assert
    expect(info).toEqual({
      width: 600,
      height: 315,
      progressive: false,
      hasApp1: false,
      hasApp13: false,
    });
  });

  it('reads the dimensions of a progressive frame', () => {
    // Arrange
    const bytes = buildJpeg({ sof: 0xc2, width: 230, height: 230 });

    // Act
    const info = readJpegInfo(bytes);

    // Assert
    expect(info).toMatchObject({ width: 230, height: 230, progressive: true });
  });

  it('detects APP1 and APP13 metadata segments', () => {
    // Arrange
    const withExif = buildJpeg({ appMarkers: [0xe0, 0xe1] });
    const withIptc = buildJpeg({ appMarkers: [0xed] });

    // Act
    const infos = [readJpegInfo(withExif), readJpegInfo(withIptc)];

    // Assert
    expect(infos.map(({ hasApp1, hasApp13 }) => [hasApp1, hasApp13])).toEqual([
      [true, false],
      [false, true],
    ]);
  });

  it('throws on input that is not a JPEG', () => {
    // Arrange
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    // Act
    const read = () => readJpegInfo(png);

    // Assert
    expect(read).toThrow(/not a JPEG/);
  });

  it('throws on a JPEG without a frame header', () => {
    // Arrange
    const truncated = buildJpeg().slice(0, 20);

    // Act
    const read = () => readJpegInfo(truncated);

    // Assert
    expect(read).toThrow(/frame/);
  });

  it('skips fill bytes before a marker', () => {
    // Arrange
    const plain = buildJpeg({ width: 640, height: 480 });
    const padded = Uint8Array.from([...plain.slice(0, 2), 0xff, ...plain.slice(2)]);

    // Act
    const info = readJpegInfo(padded);

    // Assert
    expect(info).toMatchObject({ width: 640, height: 480 });
  });

  it('throws on bytes where a marker is expected', () => {
    // Arrange
    const plain = buildJpeg();
    const corrupt = Uint8Array.from([...plain.slice(0, 2), 0x00, ...plain.slice(3)]);

    // Act
    const read = () => readJpegInfo(corrupt);

    // Assert
    expect(read).toThrow(/Invalid JPEG marker at byte 2/);
  });
});
