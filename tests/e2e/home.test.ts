import type { Browser } from 'puppeteer-core';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
  expectAtMostOnePrimaryAction,
  expectNoA11yViolations,
  expectNoHorizontalOverflow,
} from '../helpers/e2e/assertions';
import { launchBrowser, openPage, PREVIEW_ORIGIN, SITE_PATH } from '../helpers/e2e/page';
import { pageTitle } from '../../src/lib/brand/title';
import { copy } from '../../src/lib/copy/es-co';

const SITE_URL = 'https://leandjb.github.io/recipe-cards/';
const HARINA_RGB = 'rgb(250, 246, 239)';

const DESKTOP = { width: 1280, height: 800 };
const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];

describe('home page', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('responds with status 200 and the Casa Icaco title', async () => {
    // Arrange
    const { page, status } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const title = await page.title();

    // Assert
    expect(status).toBe(200);
    expect(title).toContain('Casa Icaco');
  });

  it('uses the brand home title', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const title = await page.title();

    // Assert
    expect(title).toBe(pageTitle());
  });

  it('shows the brand name and the slogan in the header', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const header = await page.$eval('header', (element) => element.textContent);

    // Assert
    expect(header).toContain(copy.brand.name);
    expect(header).toContain(copy.brand.slogan);
  });

  it('exposes the logo as a link home with its accessible name', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const link = await page.$(`aria/${copy.brand.homeLinkLabel}[role="link"]`);
    const target = await link?.evaluate((element) => element.getAttribute('href'));

    // Assert
    expect(target).toBe(SITE_PATH);
  });

  it('declares the default share image', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const image = await page.$eval('meta[property="og:image"]', (element) =>
      element.getAttribute('content'),
    );

    // Assert
    expect(image).toBe(`${SITE_URL}og-default.png`);
  });

  it('serves the share image from the preview server', async () => {
    // Arrange
    const url = `${PREVIEW_ORIGIN}${SITE_PATH}og-default.png`;

    // Act
    const response = await fetch(url);

    // Assert
    expect(response.status).toBe(200);
  });

  it('keeps the harina background when the system prefers dark', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP, {
      mediaFeatures: [{ name: 'prefers-color-scheme', value: 'dark' }],
    });

    // Act
    const background = await page.$eval(
      'body',
      (element) => getComputedStyle(element).backgroundColor,
    );

    // Assert
    expect(background).toBe(HARINA_RGB);
  });

  it('has no WCAG 2.2 A or AA accessibility violations', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act & Assert
    await expectNoA11yViolations(page);
  });

  it('shows at most one primary action', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act & Assert
    await expectAtMostOnePrimaryAction(page);
  });

  for (const viewport of VIEWPORTS) {
    it(`has no horizontal overflow at ${String(viewport.width)} pixels wide`, async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act & Assert
      await expectNoHorizontalOverflow(page);
    });
  }
});
