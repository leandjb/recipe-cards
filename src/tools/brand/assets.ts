// Generates the brand assets from the SVG brand mark: the logo lockup, and the raster files in public/.
// Run with `pnpm brand:assets`. rsvg-convert rasterizes the SVG at the exact target size,
// then ImageMagick composes it and strips metadata. Builders are pure; only the runner does I/O.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype, { type Font } from 'opentype.js';
import { palette } from '../../lib/brand/palette.ts';
import { buildLogoSvg, markBody, type GlyphRun } from './logo.ts';

// The rasterized SVG arrives on standard input as PNG.
const FROM_STDIN = 'png:-';
// Passion One Black (weight 900): the build-time source of the wordmark outlines. Pages never load it.
const FONT_FILE = 'node_modules/@fontsource/passion-one/files/passion-one-latin-900-normal.woff';
// Font size used for the outlines; buildLogoSvg lays everything out from these units.
const OUTLINE_SIZE = 100;
const OUTLINE_DECIMALS = 2;
// Width of the lockup in the 1200 × 630 share image, which leaves a harina margin on each side.
const LOGO_RASTER_WIDTH = 840;

type RasterSource = 'mark' | 'logo';

export interface BrandRaster {
  readonly file: string;
  readonly source: RasterSource;
  // Side of the square mark, or width of the lockup, in pixels.
  readonly size: number;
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

export const logoRasterArgs = (logo: string, width: number): string[] => [
  '--width',
  String(width),
  logo,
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

export const brandRasters = (outDir: string): BrandRaster[] => {
  const specs = [
    { name: 'favicon-32.png', source: 'mark', size: 32, build: faviconArgs },
    { name: 'apple-touch-icon.png', source: 'mark', size: 140, build: touchIconArgs },
    { name: 'og-default.png', source: 'logo', size: LOGO_RASTER_WIDTH, build: shareImageArgs },
  ] as const;
  return specs.map(({ name, source, size, build }) => {
    const file = join(outDir, name);
    return { file, source, size, magickArgs: build(file) };
  });
};

const rasterizerArgs: Record<RasterSource, (svg: string, size: number) => string[]> = {
  mark: markRasterArgs,
  logo: logoRasterArgs,
};

// Outline path data, advance width and cap height of one word, in the buildLogoSvg convention.
export const glyphRun = (font: Font, text: string): GlyphRun => ({
  d: font.getPath(text, 0, 0, OUTLINE_SIZE).toPathData(OUTLINE_DECIMALS),
  width: font.getAdvanceWidth(text, OUTLINE_SIZE),
  capHeight: -font.getPath('H', 0, 0, OUTLINE_SIZE).getBoundingBox().y1,
});

const loadFont = (root: string): Font => {
  const bytes = readFileSync(join(root, FONT_FILE));
  return opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
};

export const buildLogo = (root: string, markSvg: string): string => {
  const font = loadFont(root);
  return buildLogoSvg({
    mark: markBody(markSvg),
    casa: glyphRun(font, 'Casa'),
    icaco: glyphRun(font, 'Icaco'),
  });
};

const run = (): void => {
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  const mark = join(root, 'src/assets/brand/mark.svg');
  const logo = join(root, 'src/assets/brand/logo.svg');
  const outDir = join(root, 'public');
  const sources: Record<RasterSource, string> = { mark, logo };

  writeFileSync(logo, buildLogo(root, readFileSync(mark, 'utf8')));
  mkdirSync(outDir, { recursive: true });
  copyFileSync(mark, join(outDir, 'favicon.svg'));
  copyFileSync(logo, join(outDir, 'logo.svg'));
  for (const { source, size, magickArgs } of brandRasters(outDir)) {
    const png = execFileSync('rsvg-convert', rasterizerArgs[source](sources[source], size));
    execFileSync('magick', magickArgs, { input: png, stdio: ['pipe', 'inherit', 'inherit'] });
  }
};

if (import.meta.main) {
  run();
}
