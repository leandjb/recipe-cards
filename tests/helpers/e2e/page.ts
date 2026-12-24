import puppeteer, { type Browser, type MediaFeature, type Page } from 'puppeteer-core';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const PREVIEW_PORT = 4322;
export const PREVIEW_ORIGIN = `http://127.0.0.1:${String(PREVIEW_PORT)}`;
export const SITE_PATH = '/recipe-cards/';

export interface Viewport {
  readonly width: number;
  readonly height: number;
}

export interface OpenedPage {
  readonly page: Page;
  readonly status: number;
}

// The container Chromium needs --no-sandbox; only the local preview server is loaded.
export const launchBrowser = (): Promise<Browser> =>
  puppeteer.launch({
    executablePath: process.env['CHROME_PATH'] ?? '/usr/bin/chromium',
    headless: true,
    userDataDir: mkdtempSync(join(tmpdir(), 'recipe-cards-chrome-')),
    env: {
      ...process.env,
      HOME: '/tmp',
      XDG_CONFIG_HOME: '/tmp/.config',
      XDG_CACHE_HOME: '/tmp/.cache',
    },
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-breakpad',
      '--disable-crash-reporter',
      '--disable-features=Crashpad',
    ],
  });

export interface OpenOptions {
  // Media features such as prefers-color-scheme, emulated before navigation.
  readonly mediaFeatures?: MediaFeature[];
}

export const openPage = async (
  browser: Browser,
  path: string,
  viewport: Viewport,
  options: OpenOptions = {},
): Promise<OpenedPage> => {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  if (options.mediaFeatures !== undefined) {
    await page.emulateMediaFeatures(options.mediaFeatures);
  }
  const response = await page.goto(`${PREVIEW_ORIGIN}${path}`, { waitUntil: 'load' });
  return { page, status: response?.status() ?? 0 };
};
