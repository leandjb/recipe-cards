// Reads JPEG markers in pure TypeScript: frame size, progressive encoding, and whether APP1
// (EXIF or XMP) or APP13 (IPTC) metadata segments are present. Stops at the scan data.
export interface JpegInfo {
  readonly width: number;
  readonly height: number;
  readonly progressive: boolean;
  readonly hasApp1: boolean;
  readonly hasApp13: boolean;
}

const SOI = 0xd8;
const SOS = 0xda;
const APP1 = 0xe1;
const APP13 = 0xed;
// Start-of-frame markers; 0xc4, 0xc8 and 0xcc share the range but are not frames.
const FRAME_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);
const PROGRESSIVE_MARKERS = new Set([0xc2, 0xc6, 0xca, 0xce]);

export function readJpegInfo(bytes: Uint8Array): JpegInfo {
  if (bytes[0] !== 0xff || bytes[1] !== SOI) {
    throw new Error('Input is not a JPEG: missing start-of-image marker');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let frame: Pick<JpegInfo, 'width' | 'height' | 'progressive'> | null = null;
  let hasApp1 = false;
  let hasApp13 = false;

  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      throw new Error(`Invalid JPEG marker at byte ${String(offset)}`);
    }
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === SOS) {
      break;
    }
    const length = view.getUint16(offset + 2);
    hasApp1 ||= marker === APP1;
    hasApp13 ||= marker === APP13;
    // A frame header is trusted only when its whole segment is present.
    if (FRAME_MARKERS.has(marker) && offset + 2 + length <= bytes.length) {
      frame = {
        height: view.getUint16(offset + 5),
        width: view.getUint16(offset + 7),
        progressive: PROGRESSIVE_MARKERS.has(marker),
      };
    }
    offset += 2 + length;
  }

  if (frame === null) {
    throw new Error('JPEG has no frame header');
  }
  return { ...frame, hasApp1, hasApp13 };
}
