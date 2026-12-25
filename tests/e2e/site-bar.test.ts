import type { Browser, Page } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';
import { expectNoHorizontalOverflow } from '../helpers/e2e/assertions';
import { copy } from '../../src/lib/copy/es-co';
import { tokens } from '../../src/lib/design/tokens';
import { hexToRgb } from '../helpers/e2e/dom-audits';

const PHONE = { width: 390, height: 844 };
const LANDSCAPE_PHONE = { width: 844, height: 390 };
const DESKTOP = { width: 1440, height: 900 };
const SMALL_PHONE = { width: 320, height: 568 };
const RECIPE_PATH = `${SITE_PATH}recetas/pollo-con-mole/`;
const MAX_TABS = 300;
const TOUCH_TARGET_PX = 48;
const AUDITED_VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

interface Box {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly width: number;
  readonly height: number;
  readonly centerY: number;
}

const boxOf = (page: Page, selector: string): Promise<Box> =>
  page.$eval(selector, (element) => {
    const { top, bottom, left, right, width, height } = element.getBoundingClientRect();
    return { top, bottom, left, right, width, height, centerY: top + height / 2 };
  });

// Tabs until a recipe card link has focus, so that the browser scrolls it into view.
const focusFirstCardLink = async (page: Page): Promise<void> => {
  for (let count = 0; count < MAX_TABS; count += 1) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() =>
      Boolean(document.activeElement?.matches('[data-result-slug] a')),
    );
    if (focused) {
      return;
    }
  }
  throw new Error('No recipe card link received focus');
};

describe('site bar', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('shows one aria-hidden logo lockup in the header and no name text, with the slogan only as the h1', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const lockups = await page.$$eval('header a svg', (elements) =>
      elements.map((element) => element.getAttribute('aria-hidden')),
    );
    const names = await page.$$('.site-bar__name');
    const heading = await page.$eval('h1', (element) => element.textContent.trim());

    // Assert
    expect(lockups).toEqual(['true']);
    expect(names).toEqual([]);
    expect(heading).toBe(copy.brand.slogan);
  });

  for (const viewport of AUDITED_VIEWPORTS) {
    it(`gives the logo link a touch target without horizontal overflow at ${String(viewport.width)} × ${String(viewport.height)}`, async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act
      const home = await boxOf(page, '.site-bar__home');

      // Assert
      expect(home.width).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
      expect(home.height).toBeGreaterThanOrEqual(TOUCH_TARGET_PX);
      await expectNoHorizontalOverflow(page);
    });
  }

  it('stays at the top of the viewport after scrolling on a portrait phone', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);

    // Act
    await page.evaluate(() => {
      window.scrollTo(0, 1500);
    });
    const bar = await boxOf(page, 'header.site-bar');

    // Assert
    expect(Math.abs(bar.top)).toBeLessThan(1);
  });

  it('scrolls away with the page in landscape at compact height', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, LANDSCAPE_PHONE);

    // Act
    await page.evaluate(() => {
      window.scrollTo(0, 1500);
    });
    const bar = await boxOf(page, 'header.site-bar');

    // Assert
    expect(bar.bottom).toBeLessThanOrEqual(0);
  });

  it('keeps the catalog heading below the bar when the page opens at the recetas fragment', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}#recetas`, PHONE);

    // Act
    const bar = await boxOf(page, 'header.site-bar');
    const heading = await boxOf(page, '#recetas-title');

    // Assert
    expect(heading.top).toBeGreaterThanOrEqual(bar.bottom);
  });

  it('keeps a focused recipe card link below the bar on a portrait phone', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    await focusFirstCardLink(page);

    // Act
    const bar = await boxOf(page, 'header.site-bar');
    const focused = await page.evaluate(() => {
      const { top } = document.activeElement?.getBoundingClientRect() ?? { top: 0 };
      return top;
    });

    // Assert
    expect(focused).toBeGreaterThanOrEqual(bar.bottom);
  });

  it('marks the Recetas link with a bottom indicator at least 3 pixels thick on the home page', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const thickness = await page.$eval('a[aria-current="page"]', (element) =>
      Number.parseFloat(getComputedStyle(element).borderBlockEndWidth),
    );

    // Assert
    expect(thickness).toBeGreaterThanOrEqual(3);
  });

  it('focuses the skip link first and moves focus to the main content on Enter', async () => {
    // Arrange
    const { page } = await openPage(browser, RECIPE_PATH, PHONE);

    // Act
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => document.activeElement?.textContent.trim());
    await page.keyboard.press('Enter');
    const focusedId = await page.evaluate(() => document.activeElement?.id);

    // Assert
    expect(first).toBe(copy.site.skipLink);
    expect(focusedId).toBe('main-content');
  });

  it('keeps both navigation links inside the viewport and at least 48 pixels square at 320 × 568', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, SMALL_PHONE);

    // Act
    const links = await page.$$eval('.site-bar__nav a', (elements) =>
      elements.map((element) => {
        const { left, right, width, height } = element.getBoundingClientRect();
        return { left, right, width, height };
      }),
    );

    // Assert
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link.left).toBeGreaterThanOrEqual(0);
      expect(link.right).toBeLessThanOrEqual(SMALL_PHONE.width);
      expect(link.width).toBeGreaterThanOrEqual(48);
      expect(link.height).toBeGreaterThanOrEqual(48);
    }
  });

  it('separates the bar from the content with a hairline rule, the page background and no shadow', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, DESKTOP);

    // Act
    const style = await page.$eval('header.site-bar', (element) => {
      const computed = getComputedStyle(element);
      return {
        width: computed.borderBottomWidth,
        color: computed.borderBottomColor,
        background: computed.backgroundColor,
        shadow: computed.boxShadow,
      };
    });

    // Assert
    expect(style).toEqual({
      width: '1px',
      color: hexToRgb(tokens.color.rule),
      background: hexToRgb(tokens.color.page),
      shadow: 'none',
    });
  });
});
