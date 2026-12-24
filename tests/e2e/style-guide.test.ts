import type { Browser } from 'puppeteer-core';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
  expectFocusRing,
  expectNoA11yViolations,
  expectNoHorizontalOverflow,
  expectTouchTargets,
} from '../helpers/e2e/assertions';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const STYLE_GUIDE_PATH = `${SITE_PATH}guia-de-estilo/`;
const FOCUS_SAMPLE = '#focus-sample';
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };
const VIEWPORTS = [PHONE, DESKTOP];

describe('style guide page', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('responds with status 200', async () => {
    // Arrange
    const path = STYLE_GUIDE_PATH;

    // Act
    const { status } = await openPage(browser, path, PHONE);

    // Assert
    expect(status).toBe(200);
  });

  for (const viewport of VIEWPORTS) {
    const size = `${String(viewport.width)} x ${String(viewport.height)}`;

    it(`has no WCAG 2.2 A or AA violations at ${size}`, async () => {
      // Arrange
      const { page } = await openPage(browser, STYLE_GUIDE_PATH, viewport);

      // Act & Assert
      await expectNoA11yViolations(page);
    });

    it(`keeps every touch target at least 48 x 48 at ${size}`, async () => {
      // Arrange
      const { page } = await openPage(browser, STYLE_GUIDE_PATH, viewport);

      // Act & Assert
      await expectTouchTargets(page);
    });

    it(`has no horizontal overflow at ${size}`, async () => {
      // Arrange
      const { page } = await openPage(browser, STYLE_GUIDE_PATH, viewport);

      // Act & Assert
      await expectNoHorizontalOverflow(page);
    });

    it(`shows the focus ring on a button at ${size}`, async () => {
      // Arrange
      const { page } = await openPage(browser, STYLE_GUIDE_PATH, viewport);

      // Act & Assert
      await expectFocusRing(page, FOCUS_SAMPLE);
    });
  }

  it('drops transition and animation durations to zero under reduced motion', async () => {
    // Arrange
    const { page } = await openPage(browser, STYLE_GUIDE_PATH, DESKTOP, {
      mediaFeatures: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });

    // Act
    const durations = await page.$$eval('.button, .chip', (elements) =>
      elements.flatMap((element) => {
        const style = getComputedStyle(element);
        return [style.transitionDuration, style.animationDuration];
      }),
    );

    // Assert
    expect(durations.length).toBeGreaterThan(0);
    expect(durations.filter((duration) => duration !== '0s')).toEqual([]);
  });
});
