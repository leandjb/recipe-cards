import {
  accessSync,
  constants,
  readFileSync,
  rmSync,
  mkdtempSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const ROOT_CONFIGS = [
  'astro.config.ts',
  'vitest.config.ts',
  'eslint.config.ts',
  'prettier.config.ts',
];
const RELATIVE_IMPORT = /\bfrom\s+['"](\.{1,2}\/[^'"]*)['"]/g;
const HAS_EXTENSION = /\.(?:[cm]?[jt]s|json)$/;

// Lists the relative import specifiers without a file extension, as `file: specifier`.
const findExtensionlessImports = (file: string): string[] =>
  [...readFileSync(join(repoRoot, file), 'utf8').matchAll(RELATIVE_IMPORT)]
    .map((match) => match[1] ?? '')
    .filter((specifier) => !HAS_EXTENSION.test(specifier))
    .map((specifier) => `${file}: ${specifier}`);

const readPackageManager = (): string => {
  const manifest = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
    packageManager?: string;
  };
  return manifest.packageManager ?? '';
};

describe('container toolchain', () => {
  it('runs Node.js 24', () => {
    // Arrange
    const expectedMajor = '24.';

    // Act
    const version = process.versions.node;

    // Assert
    expect(version.startsWith(expectedMajor)).toBe(true);
  });

  it('runs the pnpm version declared in packageManager', () => {
    // Arrange
    const declared = readPackageManager();

    // Act
    const installed = execFileSync('pnpm', ['--version'], { encoding: 'utf8' }).trim();

    // Assert
    expect(declared).toBe(`pnpm@${installed}`);
  });

  it('builds the static site before integration tests', () => {
    // Arrange
    const manifest = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>;
    };

    // Act
    const integrationCommand = manifest.scripts?.['test:integration'] ?? '';

    // Assert
    expect(integrationCommand).toBe('astro build && vitest run --project integration');
  });

  it('prepares pnpm in a writable Corepack cache', () => {
    // Arrange
    const dockerfile = readFileSync(join(repoRoot, 'Dockerfile'), 'utf8');
    const declared = readPackageManager().replace('pnpm@', '');

    // Act
    const cacheSetting = dockerfile.includes('COREPACK_HOME=/tmp/corepack');
    const preparedManager = dockerfile.includes(`corepack prepare pnpm@${declared} --activate`);

    // Assert
    expect(cacheSetting).toBe(true);
    expect(preparedManager).toBe(true);
  });

  it('disables Astro telemetry in the container', () => {
    // Arrange
    const dockerfile = readFileSync(join(repoRoot, 'Dockerfile'), 'utf8');

    // Act
    const telemetryDisabled = dockerfile.includes('ASTRO_TELEMETRY_DISABLED=1');

    // Assert
    expect(telemetryDisabled).toBe(true);
  });

  it('disables Chromium crash reporting in container E2E tests', () => {
    // Arrange
    const launcher = readFileSync(join(repoRoot, 'tests/helpers/e2e/page.ts'), 'utf8');

    // Act
    const crashReportingDisabled = launcher.includes('--disable-crash-reporter');
    const temporaryProfile = launcher.includes(
      "mkdtempSync(join(tmpdir(), 'recipe-cards-chrome-'))",
    );
    const temporaryHome = launcher.includes("HOME: '/tmp'");

    // Assert
    expect(crashReportingDisabled).toBe(true);
    expect(temporaryProfile).toBe(true);
    expect(temporaryHome).toBe(true);
  });

  it('imports relative modules with a file extension in the root config files', () => {
    // Arrange
    const files = ROOT_CONFIGS;

    // Act
    const extensionless = files.flatMap(findExtensionlessImports);

    // Assert
    expect(extensionless, extensionless.join('\n')).toEqual([]);
  });

  it('provides an executable Chromium at CHROME_PATH or /usr/bin/chromium', () => {
    // Arrange
    const chromium = process.env['CHROME_PATH'] ?? '/usr/bin/chromium';

    // Act
    const check = (): void => {
      accessSync(chromium, constants.X_OK);
    };

    // Assert
    expect(check).not.toThrow();
  });

  it('provides ImageMagick 7 through the magick command', () => {
    // Arrange
    const expectedBanner = /ImageMagick 7\./;

    // Act
    const output = execFileSync('magick', ['-version'], { encoding: 'utf8' });

    // Assert
    expect(output).toMatch(expectedBanner);
  });

  it('provides rsvg-convert to rasterize SVG files', () => {
    // Arrange
    const expectedBanner = /rsvg-convert version/;

    // Act
    const output = execFileSync('rsvg-convert', ['--version'], { encoding: 'utf8' });

    // Assert
    expect(output).toMatch(expectedBanner);
  });

  it('writes workspace files owned by the container UID and GID', () => {
    // Arrange
    const probeDir = mkdtempSync(join(repoRoot, '.toolchain-probe-'));
    const probeFile = join(probeDir, 'probe.txt');

    try {
      // Act
      writeFileSync(probeFile, 'probe');
      const stats = statSync(probeFile);

      // Assert
      expect(stats.uid).toBe(process.getuid?.());
      expect(stats.gid).toBe(process.getgid?.());
    } finally {
      rmSync(probeDir, { recursive: true, force: true });
    }
  });
});
