import type { Browser } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tokens } from '../../src/lib/design/tokens';
import { hexToRgb } from '../helpers/e2e/dom-audits';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const PHONE = { width: 390, height: 844 };
const NOTES_RECIPE_PATH = `${SITE_PATH}recetas/pollo-con-mole/`;

describe('recipe page', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('opens a card on the matching recipe page', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const card = await page.$('[data-result-slug] a');
    if (card === null) {
      throw new Error('No catalog card link found');
    }
    const title = await card.evaluate((element) => element.textContent.trim());

    // Act
    await card.click();
    await page.waitForNavigation({ waitUntil: 'load' });
    const heading = await page.$eval('h1', (element) => element.textContent.trim());

    // Assert
    expect(heading).toBe(title);
  });

  it('keeps two checked ingredients on reload and clears after the catalog', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/`, PHONE);
    const inputs = await page.$$('input[data-ingredient-id]');

    // Act
    if (inputs[0] === undefined || inputs[1] === undefined) {
      throw new Error('Recipe does not render two ingredient checkboxes');
    }
    await inputs[0].click();
    await inputs[1].click();
    await page.reload({ waitUntil: 'load' });
    const checkedAfterReload = await page.$$eval(
      'input[data-ingredient-id]:checked',
      (elements) => elements.length,
    );
    const { page: catalogPage } = await openPage(browser, SITE_PATH, PHONE);
    await catalogPage.goto(`http://127.0.0.1:4322${SITE_PATH}recetas/pollo-con-mole/`, {
      waitUntil: 'load',
    });
    const checkedAfterCatalog = await catalogPage.$$eval(
      'input[data-ingredient-id]:checked',
      (elements) => elements.length,
    );

    // Assert
    expect(checkedAfterReload).toBe(2);
    expect(checkedAfterCatalog).toBe(0);
  });

  it('builds the report link and exposes origin links when present', async () => {
    // Arrange
    const slug = 'pollo-con-mole';
    const { page: originRecipePage } = await openPage(
      browser,
      `${SITE_PATH}recetas/${slug}/`,
      PHONE,
    );
    let originPage:
      { path: string; href: string | null; rel: string | null; target: string | null } | undefined;

    // Act
    const match = await originRecipePage.$('.recipe-origin a');
    if (match !== null) {
      originPage = await match.evaluate((element) => ({
        path: window.location.pathname,
        href: element.getAttribute('href'),
        rel: element.getAttribute('rel'),
        target: element.getAttribute('target'),
      }));
    }

    // Assert
    expect(originPage).toBeDefined();
    if (originPage === undefined) {
      throw new Error('No recipe origin link found');
    }
    expect(originPage.target).toBe('_blank');
    expect(originPage.rel).toBe('noopener noreferrer');
  });

  it('pre-fills the GitHub report issue', async () => {
    // Arrange
    const path = `${SITE_PATH}recetas/pollo-con-mole/`;
    const { page } = await openPage(browser, path, PHONE);
    const heading = await page.$eval('h1', (element) => element.textContent.trim());

    // Act
    const report = await page.$('a[href^="https://github.com/leandjb/recipe-cards/issues/new"]');
    if (report === null) {
      throw new Error('No report link found');
    }
    const href = await report.evaluate((element) => element.getAttribute('href'));
    if (href === null) {
      throw new Error('Report link has no href');
    }
    const parsed = new URL(href);

    // Assert
    expect(parsed.origin + parsed.pathname).toBe(
      'https://github.com/leandjb/recipe-cards/issues/new',
    );
    expect(parsed.searchParams.get('title')).toBe(`Error en la receta: ${heading}`);
    expect(parsed.searchParams.get('body')).toContain(`https://leandjb.github.io${path}`);
  });

  it('rounds the hero photo with the media radius', async () => {
    // Arrange
    const { page } = await openPage(browser, NOTES_RECIPE_PATH, PHONE);

    // Act
    const radius = await page.$eval(
      '.recipe-hero img',
      (image) => getComputedStyle(image).borderTopLeftRadius,
    );

    // Assert
    expect(radius).toBe('12px');
  });

  it('separates the main sections with hairline rules and no boxes', async () => {
    // Arrange
    const { page } = await openPage(browser, NOTES_RECIPE_PATH, PHONE);

    // Act
    const sections = await page.$$eval('.recipe-section', (elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return {
          top: style.borderTopWidth,
          topColor: style.borderTopColor,
          others: [style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
        };
      }),
    );

    // Assert
    const [first, ...rest] = sections;
    expect(sections.length).toBeGreaterThanOrEqual(4);
    expect(first?.top).toBe('0px');
    for (const section of rest) {
      expect(section.top).toBe('1px');
      expect(section.topColor).toBe(hexToRgb(tokens.color.rule));
    }
    for (const section of sections) {
      expect(section.others).toEqual(['0px', '0px', '0px']);
    }
  });
});
