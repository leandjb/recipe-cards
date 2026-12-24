import type { Browser } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  expectAtMostOnePrimaryAction,
  expectNoA11yViolations,
  expectNoHorizontalOverflow,
  expectTouchTargets,
} from '../helpers/e2e/assertions';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const UNKNOWN_PATH = `${SITE_PATH}no-existe/`;
const PHONE = { width: 320, height: 568 };

describe('not-found page', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('shows the not-found message and the home action', async () => {
    // Arrange
    const { page } = await openPage(browser, UNKNOWN_PATH, PHONE);

    // Act
    const message = await page.$eval('main', (element) => element.textContent);
    const action = await page.$('aria/Volver a las recetas[role="link"]');
    const href = await action?.evaluate((element) => element.getAttribute('href'));

    // Assert
    expect(message).toContain('Esta receta');
    expect(href).toBe(SITE_PATH);
  });

  it('passes the page audits', async () => {
    // Arrange
    const { page } = await openPage(browser, UNKNOWN_PATH, PHONE);

    // Act & Assert
    await expectNoA11yViolations(page);
    await expectNoHorizontalOverflow(page);
    await expectTouchTargets(page);
    await expectAtMostOnePrimaryAction(page);
  });
});
