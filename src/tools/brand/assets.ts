// Generates the raster brand assets in public/ from the SVG brand mark.
// Run with `pnpm brand:assets`. rsvg-convert rasterizes the mark at the exact target size,
// then ImageMagick composes it and strips metadata. Builders are pure; only the runner does I/O.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { palette } from '../../lib/brand/palette.ts';

// The rasterized mark arrives on standard input as PNG.
const FROM_STDIN = 'png:-';

export interface BrandRaster {
  readonly file: string;
  readonly markSize: number;
  readonly magickArgs: readonly string[];
}

export const markRasterArgs = (mark: string, size: number): string[] => [
  '--width',
  String(size),
  '--height',
  String(size),
  '--keep-aspect-ratio',
  mark,
];

const onHarina = (width: number, height: number): string[] => [
  '-background',
  palette.harina,
  '-gravity',
  'center',
  '-extent',
  `${String(width)}x${String(height)}`,
  '-flatten',
];

export const faviconArgs = (output: string): string[] => [FROM_STDIN, '-strip', output];

export const touchIconArgs = (output: string): string[] => [
  FROM_STDIN,
  ...onHarina(180, 180),
  '-strip',
  output,
];

export const shareImageArgs = (output: string): string[] => [
  FROM_STDIN,
  ...onHarina(1200, 630),
  '-strip',
  '-quality',
  '90',
  output,
];

export const brandRasters = (outDir: string): BrandRaster[] =>
  [
    { name: 'favicon-32.png', markSize: 32, build: faviconArgs },
    { name: 'apple-touch-icon.png', markSize: 140, build: touchIconArgs },
    { name: 'og-default.png', markSize: 360, build: shareImageArgs },
  ].map(({ name, markSize, build }) => {
    const file = join(outDir, name);
    return { file, markSize, magickArgs: build(file) };
  });

const run = (): void => {
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  const mark = join(root, 'src/assets/brand/mark.svg');
  const outDir = join(root, 'public');

  mkdirSync(outDir, { recursive: true });
  copyFileSync(mark, join(outDir, 'favicon.svg'));
  for (const { markSize, magickArgs } of brandRasters(outDir)) {
    const png = execFileSync('rsvg-convert', markRasterArgs(mark, markSize));
    execFileSync('magick', magickArgs, { input: png, stdio: ['pipe', 'inherit', 'inherit'] });
  }
};

if (import.meta.main) {
  run();
}
