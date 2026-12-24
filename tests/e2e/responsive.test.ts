import type { Browser } from 'puppeteer-core';
import { expect } from 'vitest';
import { afterAll, beforeAll, describe, it } from 'vitest';
import {
  expectAtMostOnePrimaryAction,
  expectNoA11yViolations,
  expectNoHorizontalOverflow,
  expectTouchTargets,
} from '../helpers/e2e/assertions';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

describe('responsive pages', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  for (const viewport of VIEWPORTS) {
    it(`passes audits on the catalog at ${String(viewport.width)} x ${String(viewport.height)}`, async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act & Assert
      await expectNoA11yViolations(page);
      await expectNoHorizontalOverflow(page);
      await expectTouchTargets(page);
      await expectAtMostOnePrimaryAction(page);
    });

    it(`passes audits on a recipe page at ${String(viewport.width)} x ${String(viewport.height)}`, async () => {
      // Arrange
      const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/`, viewport);

      // Act & Assert
      await expectNoA11yViolations(page);
      await expectNoHorizontalOverflow(page);
      await expectTouchTargets(page);
      await expectAtMostOnePrimaryAction(page);
    });

    it(`passes audits on the not-found page at ${String(viewport.width)} x ${String(viewport.height)}`, async () => {
      // Arrange
      const { page } = await openPage(browser, `${SITE_PATH}no-existe/`, viewport);

      // Act & Assert
      await expectNoA11yViolations(page);
      await expectNoHorizontalOverflow(page);
      await expectTouchTargets(page);
      await expectAtMostOnePrimaryAction(page);
    });
  }

  it('keeps catalog controls out of a 44px left safe area', async () => {
    // Arrange
    const viewport = { width: 844, height: 390 };
    const { page } = await openPage(browser, SITE_PATH, viewport);
    await page.addStyleTag({
      content: ':root { --safe-left: 44px; }',
    });

    // Act
    const outside = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLElement>(
          'a[href], button, summary, input[type="checkbox"]',
        ),
      ]
        .filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && box.height > 0;
        })
        .map((element) => {
          const box = element.getBoundingClientRect();
          return { text: element.textContent.trim(), left: box.left, right: box.right };
        })
        .filter((entry) => entry.left < 44 || entry.right < 44),
    );

    // Assert
    expect(outside).toEqual([]);
  });
});
