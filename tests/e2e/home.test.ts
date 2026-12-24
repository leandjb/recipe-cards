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
import { tokens } from '../../src/lib/design/tokens';
import { hexToRgb } from '../helpers/e2e/dom-audits';

const SITE_URL = 'https://leandjb.github.io/recipe-cards/';
const HARINA_RGB = 'rgb(250, 246, 239)';

const DESKTOP = { width: 1280, height: 800 };
const WIDE = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const SAFE_BOTTOM_PX = 44;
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

  it('shows the brand name in the header and the slogan as the page heading', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const header = await page.$eval('header', (element) => element.textContent);
    const heading = await page.$eval('h1', (element) => element.textContent.trim());

    // Assert
    expect(header).toContain(copy.brand.name);
    expect(heading).toBe(copy.brand.slogan);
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

  it('puts the introduction on a full-width surface band aligned with the catalog column', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, WIDE);

    // Act
    const result = await page.evaluate(() => {
      const band = document.querySelector('.page-intro') as Element;
      const box = band.getBoundingClientRect();
      const left = (selector: string): number =>
        (document.querySelector(selector) as Element).getBoundingClientRect().left;
      return {
        background: getComputedStyle(band).backgroundColor,
        left: box.left,
        right: box.right,
        viewport: window.innerWidth,
        headingLeft: left('.page-intro h1'),
        catalogLeft: left('#recetas-title'),
        headingInMain: document.querySelector('main h1') !== null,
      };
    });

    // Assert
    expect(result.background).toBe(hexToRgb(tokens.color.surface));
    expect(result.left).toBe(0);
    expect(result.right).toBe(result.viewport);
    expect(Math.abs(result.headingLeft - result.catalogLeft)).toBeLessThanOrEqual(1);
    expect(result.headingInMain).toBe(true);
  });

  it('shows the footer as a full-width surface band with the brand name before the credit', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, WIDE);

    // Act
    const result = await page.evaluate(() => {
      const footer = document.querySelector('footer') as Element;
      const box = footer.getBoundingClientRect();
      const name = footer.querySelector('.page-footer__name') as Element;
      const link = footer.querySelector('a') as Element;
      const nameStyle = getComputedStyle(name);
      return {
        background: getComputedStyle(footer).backgroundColor,
        left: box.left,
        right: box.right,
        viewport: window.innerWidth,
        nameText: name.textContent.trim(),
        nameFont: nameStyle.fontFamily,
        nameColor: nameStyle.color,
        nameBeforeLink: Boolean(
          name.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
        linkText: link.textContent.trim(),
      };
    });

    // Assert
    expect(result.background).toBe(hexToRgb(tokens.color.surface));
    expect(result.left).toBe(0);
    expect(result.right).toBe(result.viewport);
    expect(result.nameText).toBe(copy.brand.name);
    expect(result.nameFont.startsWith('"Fraunces Variable"')).toBe(true);
    expect(result.nameColor).toBe(hexToRgb(tokens.color.text));
    expect(result.nameBeforeLink).toBe(true);
    expect(result.linkText).toBe(copy.site.footerCredit);
  });

  it('keeps the footer link out of a 44px bottom safe area', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    await page.addStyleTag({ content: `:root { --safe-bottom: ${String(SAFE_BOTTOM_PX)}px; }` });

    // Act
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    const result = await page.$eval('footer a', (link) => ({
      bottom: link.getBoundingClientRect().bottom,
      viewport: window.innerHeight,
    }));

    // Assert
    // One pixel of tolerance absorbs the rounding of the scroll height.
    expect(result.bottom).toBeLessThanOrEqual(result.viewport - SAFE_BOTTOM_PX + 1);
  });
});
