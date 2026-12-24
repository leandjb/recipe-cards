// The photo normalization contract: a 600 x 315 progressive sRGB JPEG of at most 100 KB.
export const PHOTO_WIDTH = 600;
export const PHOTO_HEIGHT = 315;
export const MAX_PHOTO_BYTES = 100 * 1024;

// Quality starts at 82 and steps down by 6 until the file fits, with a floor of 64.
export const QUALITY_STEPS = Object.freeze([82, 76, 70, 64] as const);

const SIZE = `${String(PHOTO_WIDTH)}x${String(PHOTO_HEIGHT)}`;

// Arguments for `magick`: strip metadata, fill and center-crop to the exact size, and encode
// a progressive JPEG with 4:2:0 chroma subsampling.
export const buildNormalizeArgs = (
  input: string,
  output: string,
  quality: number = QUALITY_STEPS[0],
): string[] => [
  input,
  '-auto-orient',
  '-strip',
  '-colorspace',
  'sRGB',
  '-resize',
  `${SIZE}^`,
  '-gravity',
  'center',
  '-extent',
  SIZE,
  '-sampling-factor',
  '4:2:0',
  '-interlace',
  'JPEG',
  '-quality',
  String(quality),
  output,
];
