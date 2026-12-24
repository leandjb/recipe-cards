import type { Browser, Page } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { copy } from '../../src/lib/copy/es-co';
import { expectNoA11yViolations } from '../helpers/e2e/assertions';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const PHONE = { width: 390, height: 844 };

const readSlugs = async (page: Page): Promise<string[]> =>
  page.$$eval('[data-result-slug]', (cards) =>
    cards
      .map((card) => card.getAttribute('data-result-slug'))
      .filter((slug): slug is string => slug !== null),
  );

const findMultiStepSlug = async (browser: Browser): Promise<string> => {
  const { page } = await openPage(browser, SITE_PATH, PHONE);
  const slugs = await readSlugs(page);
  for (const slug of slugs) {
    await page.goto(`http://127.0.0.1:4322${SITE_PATH}recetas/${slug}/cocinar/`, {
      waitUntil: 'load',
    });
    const count = await page.$$eval('section.step', (sections) => sections.length);
    if (count >= 4) {
      await page.close();
      return slug;
    }
  }
  await page.close();
  throw new Error('No built recipe has at least four steps');
};

describe('cooking mode', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('enters cooking, navigates and finishes back at the recipe', async () => {
    // Arrange
    const slug = 'pollo-con-mole';
    const { page } = await openPage(browser, `${SITE_PATH}recetas/${slug}/`, PHONE);

    // Act
    await page.click('a.button--primary');
    await page.waitForNavigation({ waitUntil: 'load' });
    const stepCount = await page.$$eval('section.step', (sections) => sections.length);
    const stepOne = await page.$eval('section.step[aria-current="step"] h2', (heading) =>
      heading.textContent.trim(),
    );
    await page.click('[data-cooking-next]');
    const stepTwo = await page.$eval('section.step[aria-current="step"] h2', (heading) =>
      heading.textContent.trim(),
    );
    await page.click('[data-cooking-previous]');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    for (let remaining = stepCount; remaining >= 1; remaining -= 1) {
      await page.click('[data-cooking-next]');
    }

    // Assert
    expect(stepOne).toContain('Paso 1');
    expect(stepTwo).toContain('Paso 2');
    expect(await page.$eval('#fin', (section) => section.getAttribute('aria-current'))).toBe(
      'finish',
    );
    expect(await page.$eval('#fin', (section) => section.textContent)).toContain(
      copy.cooking.finishedHeading,
    );
    const backNavigation = page.waitForNavigation({ waitUntil: 'load' });
    await page.click('[data-cooking-back]');
    await backNavigation;
    expect(new URL(page.url()).pathname).toBe(`${SITE_PATH}recetas/${slug}/`);
  });

  it('restores step fragments and rejects an out-of-range fragment', async () => {
    // Arrange
    const slug = await findMultiStepSlug(browser);
    const { page } = await openPage(browser, `${SITE_PATH}recetas/${slug}/cocinar/#paso-4`, PHONE);

    // Act
    const four = await page.$eval('section.step[aria-current="step"] h2', (heading) =>
      heading.textContent.trim(),
    );
    const invalid = await openPage(browser, `${SITE_PATH}recetas/${slug}/cocinar/#paso-99`, PHONE);
    const one = await invalid.page.$eval('section.step[aria-current="step"] h2', (heading) =>
      heading.textContent.trim(),
    );

    // Assert
    expect(four).toContain('Paso 4');
    expect(one).toContain('Paso 1');
  });

  it('persists text size and keeps timers across a step change', async () => {
    // Arrange
    const slug = 'pollo-con-mole';
    const { page } = await openPage(browser, `${SITE_PATH}recetas/${slug}/cocinar/`, PHONE);

    // Act
    for (let count = 0; count < 4; count += 1) {
      await page.click('[data-font-larger]');
    }
    const status = await page.$eval('[data-cooking-font-status]', (element) =>
      element.textContent.trim(),
    );
    const disabled = await page.$eval(
      '[data-font-larger]',
      (element) => (element as HTMLButtonElement).disabled,
    );
    await page.click('[data-cooking-next]');
    await page.$eval('[data-cooking-timer-start]', (element) => {
      (element as HTMLButtonElement).click();
    });
    await new Promise((resolve) => setTimeout(resolve, 2_100));
    const timerState = await page.$eval('[data-cooking-timer-start]', (element) => ({
      hidden: (element as HTMLButtonElement).hidden,
      minutes: (element as HTMLButtonElement).dataset.timerMinutes ?? null,
      text: element.textContent.trim(),
    }));
    const countdown = await page.$eval('[data-cooking-timer]', (element) =>
      element.textContent.trim(),
    );
    await page.click('[data-cooking-next]');
    const countdownAfterStep = await page.$eval('[data-cooking-timer]', (element) =>
      element.textContent.trim(),
    );
    await page.$eval('[data-cooking-pause]', (element) => {
      (element as HTMLButtonElement).click();
    });

    // Assert
    expect(status).toBe(copy.cooking.fontStatus(200));
    expect(disabled).toBe(true);
    expect(countdown, JSON.stringify(timerState)).not.toBe('');
    expect(countdownAfterStep).not.toBe('');
  });

  it('does not expose size controls outside cooking and hides them without JavaScript', async () => {
    // Arrange
    const home = await openPage(browser, SITE_PATH, PHONE);
    const recipe = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/`, PHONE);
    const noJsPage = await browser.newPage();
    await noJsPage.setViewport(PHONE);
    await noJsPage.setJavaScriptEnabled(false);

    // Act
    await noJsPage.goto(`http://127.0.0.1:4322${SITE_PATH}recetas/pollo-con-mole/cocinar/`, {
      waitUntil: 'load',
    });
    const sizeHome = await home.page.$$('[data-font-larger]');
    const sizeRecipe = await recipe.page.$$('[data-font-larger]');
    const steps = await noJsPage.$$('section.step');
    const visibleScriptControls = await noJsPage.$$eval(
      '[data-requires-js]',
      (elements) =>
        elements.filter((element) => getComputedStyle(element).display !== 'none').length,
    );

    // Assert
    expect(sizeHome).toHaveLength(0);
    expect(sizeRecipe).toHaveLength(0);
    expect(steps.length).toBeGreaterThan(0);
    expect(visibleScriptControls).toBe(0);
  });

  it('continues without a wake lock and reports no page errors', async () => {
    // Arrange
    const errors: string[] = [];
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, PHONE);
    page.on('pageerror', (error) => {
      errors.push(String(error));
    });

    // Act
    await page.reload({ waitUntil: 'load' });
    await page.click('[data-cooking-next]');

    // Assert
    expect(errors).toEqual([]);
  });

  it('paints the cooking page with the solarized-light theme', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, PHONE);

    // Act
    const background = await page.$eval(
      'body',
      (element) => getComputedStyle(element).backgroundColor,
    );
    const stepColor = await page.$eval(
      'section.step[aria-current="step"]',
      (element) => getComputedStyle(element).color,
    );

    // Assert
    expect(background).toBe('rgb(253, 246, 227)');
    expect(stepColor).toBe('rgb(7, 54, 66)');
  });

  it('keeps the brand background on the recipe page', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/`, PHONE);

    // Act
    const background = await page.$eval(
      'body',
      (element) => getComputedStyle(element).backgroundColor,
    );

    // Assert
    expect(background).toBe('rgb(250, 246, 239)');
  });

  it('keeps the solarized-light background with a dark system color scheme', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, PHONE, {
      mediaFeatures: [{ name: 'prefers-color-scheme', value: 'dark' }],
    });

    // Act
    const background = await page.$eval(
      'body',
      (element) => getComputedStyle(element).backgroundColor,
    );

    // Assert
    expect(background).toBe('rgb(253, 246, 227)');
  });

  it('keeps the solarized-light background without JavaScript', async () => {
    // Arrange
    const noJsPage = await browser.newPage();
    await noJsPage.setViewport(PHONE);
    await noJsPage.setJavaScriptEnabled(false);

    // Act
    await noJsPage.goto(`http://127.0.0.1:4322${SITE_PATH}recetas/pollo-con-mole/cocinar/`, {
      waitUntil: 'load',
    });
    const background = await noJsPage.$eval(
      'body',
      (element) => getComputedStyle(element).backgroundColor,
    );

    // Assert
    expect(background).toBe('rgb(253, 246, 227)');
  });

  it('gives the timer dialog the theme page background', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, PHONE);

    // Act
    await page.$eval('[data-cooking-timer-dialog]', (element) => {
      (element as HTMLDialogElement).showModal();
    });
    const background = await page.$eval(
      '[data-cooking-timer-dialog]',
      (element) => getComputedStyle(element).backgroundColor,
    );

    // Assert
    expect(background).toBe('rgb(253, 246, 227)');
  });

  it('passes the accessibility audit on the cooking page at phone size', async () => {
    // Arrange
    const { page } = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, PHONE);

    // Act
    // Assert
    await expectNoA11yViolations(page);
  });
});
