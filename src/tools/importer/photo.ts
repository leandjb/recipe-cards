// Normalizes a downloaded share image with ImageMagick and records its hash. Sources smaller
// than the target are rejected, never upscaled. The photo is written to a temporary file and
// renamed only when it meets every constraint, so a failure leaves no photo behind.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import {
  buildNormalizeArgs,
  MAX_PHOTO_BYTES,
  PHOTO_HEIGHT,
  PHOTO_WIDTH,
  QUALITY_STEPS,
} from '../../lib/image/normalize.ts';

export interface NormalizedPhoto {
  readonly sha256: string;
  readonly bytes: number;
  readonly quality: number;
}

const readSize = (input: string): { width: number; height: number } => {
  const [width = 0, height = 0] = execFileSync(
    'magick',
    ['identify', '-format', '%w %h', `${input}[0]`],
    {
      encoding: 'utf8',
    },
  )
    .trim()
    .split(' ')
    .map(Number);
  return { width, height };
};

export const sha256Of = (file: string): string =>
  createHash('sha256').update(readFileSync(file)).digest('hex');

export function normalizePhoto(input: string, output: string): NormalizedPhoto {
  const { width, height } = readSize(input);
  if (width < PHOTO_WIDTH || height < PHOTO_HEIGHT) {
    throw new Error(
      `Source image is ${String(width)} x ${String(height)}; at least ${String(PHOTO_WIDTH)} x ${String(PHOTO_HEIGHT)} is required`,
    );
  }
  const temporary = `${output}.tmp.jpg`;
  try {
    for (const quality of QUALITY_STEPS) {
      execFileSync('magick', buildNormalizeArgs(input, temporary, quality));
      const bytes = statSync(temporary).size;
      if (bytes <= MAX_PHOTO_BYTES) {
        renameSync(temporary, output);
        return { sha256: sha256Of(output), bytes, quality };
      }
    }
    throw new Error(
      `Photo exceeds ${String(MAX_PHOTO_BYTES)} bytes even at quality ${String(QUALITY_STEPS.at(-1))}`,
    );
  } finally {
    rmSync(temporary, { force: true });
  }
}
