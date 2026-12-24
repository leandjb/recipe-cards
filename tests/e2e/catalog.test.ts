import type { Browser } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { matches, type FilterIndexEntry } from '../../src/lib/filters/match';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const PHONE = { width: 390, height: 844 };

const readIndex = async (page: import('puppeteer-core').Page): Promise<FilterIndexEntry[]> =>
  page.$eval('#recipe-index', (element) => JSON.parse(element.textContent) as FilterIndexEntry[]);

const setChip = async (
  page: import('puppeteer-core').Page,
  selector: string,
  checked: boolean,
): Promise<void> => {
  await page.$eval(
    selector,
    (element, nextChecked) => {
      const input = element as HTMLInputElement;
      input.checked = nextChecked;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    },
    checked,
  );
};

describe('catalog page', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('lists one card per built index entry', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);

    // Act
    const index = await readIndex(page);
    const cards = await page.$$('[data-result-slug]');

    // Assert
    expect(cards).toHaveLength(index.length);
  });

  it('filters by dinner and gluten-free and keeps the selection on reload', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);
    const expected = index.filter((entry) =>
      matches(entry, {
        mealTypes: ['dinner'],
        diets: ['gluten-free'],
        mainFlavors: [],
        equipment: [],
        difficulty: [],
      }),
    );

    // Act
    await setChip(page, 'input[name="comida"][value="cena"]', true);
    await setChip(page, 'input[name="dieta"][value="sin-gluten"]', true);
    const visible = await page.$$eval('[data-result-slug]', (cards) =>
      cards
        .filter((card) => card.getAttribute('hidden') === null)
        .map((card) => card.getAttribute('data-result-slug')),
    );
    await page.reload({ waitUntil: 'load' });
    const afterReload = await page.$$eval('[data-result-slug]', (cards) =>
      cards
        .filter((card) => card.getAttribute('hidden') === null)
        .map((card) => card.getAttribute('data-result-slug')),
    );

    // Assert
    expect(new Set(visible)).toEqual(new Set(expected.map((entry) => entry.slug)));
    expect(afterReload).toEqual(visible);
    expect(new URL(page.url()).searchParams.get('comida')).toBe('cena');
    expect(new URL(page.url()).searchParams.get('dieta')).toBe('sin-gluten');
  });

  it('uses equipment subsets and clears to every card', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);
    await setChip(page, 'input[name="comida"][value="cena"]', true);
    await setChip(page, 'input[name="dieta"][value="sin-gluten"]', true);

    // Act
    await page.click('#clear-filters');
    await setChip(page, 'input[name="cocina"][value="microondas"]', true);
    const compatible = index.filter((entry) =>
      matches(entry, {
        mealTypes: [],
        diets: [],
        mainFlavors: [],
        equipment: ['microwave'],
        difficulty: [],
      }),
    );
    const visible = await page.$$eval('[data-result-slug]', (cards) =>
      cards
        .filter((card) => card.getAttribute('hidden') === null)
        .map((card) => card.getAttribute('data-result-slug')),
    );
    await page.click('#clear-filters');
    const cards = await page.$$('[data-result-slug]');

    // Assert
    expect(new Set(visible)).toEqual(new Set(compatible.map((entry) => entry.slug)));
    expect(cards).toHaveLength(index.length);
    expect(new URL(page.url()).search).toBe('');
  });

  it('shows an empty state for a combination with no match', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);
    const mealTypes = [...new Set(index.flatMap((entry) => [...entry.mealTypes]))];
    const diets = [...new Set(index.flatMap((entry) => [...entry.diets]))];
    const combo = mealTypes
      .flatMap((meal) => diets.map((diet) => ({ meal, diet })))
      .find(
        ({ meal, diet }) =>
          !index.some((entry) =>
            matches(entry, {
              mealTypes: [meal],
              diets: [diet],
              mainFlavors: [],
              equipment: [],
              difficulty: [],
            }),
          ),
      );

    // Act
    if (combo === undefined) {
      throw new Error('No zero-result meal/diet combination exists in the built index');
    }
    const mealSlugs: Record<string, string> = {
      breakfast: 'desayuno',
      lunch: 'almuerzo',
      dinner: 'cena',
      snack: 'refrigerio',
      side: 'acompanamiento',
      salad: 'ensalada',
      soup: 'sopa',
      dessert: 'postre',
      drink: 'bebida',
      bread: 'pan',
      sauce: 'salsa',
    };
    const dietSlugs: Record<string, string> = {
      vegetarian: 'vegetariana',
      'gluten-free': 'sin-gluten',
      'dairy-free': 'sin-lacteos',
      'low-fat': 'baja-en-grasa',
      'low-sodium': 'baja-en-sodio',
      'low-carb': 'baja-en-carbohidratos',
    };
    const mealSlug = mealSlugs[combo.meal] ?? combo.meal;
    const dietSlug = dietSlugs[combo.diet] ?? combo.diet;
    await setChip(page, `input[name="comida"][value="${mealSlug}"]`, true);
    await setChip(page, `input[name="dieta"][value="${dietSlug}"]`, true);
    const emptyHidden = await page.evaluate(() => {
      const element = document.querySelector<HTMLElement>('#catalog-empty');
      return element?.hidden ?? true;
    });

    // Assert
    expect(emptyHidden).toBe(false);
  });

  it('restores selection after back navigation from a recipe', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    await setChip(page, 'input[name="comida"][value="cena"]', true);
    await setChip(page, 'input[name="dieta"][value="sin-gluten"]', true);
    const card = await page.$('[data-result-slug]:not([hidden]) a');
    if (card === null) {
      throw new Error('No matching catalog card found');
    }

    // Act
    await card.click();
    await page.waitForNavigation({ waitUntil: 'load' });
    await page.goBack({ waitUntil: 'load' });
    const dinnerChecked = await page.$eval(
      'input[name="comida"][value="cena"]',
      (element) => element.checked,
    );
    const glutenChecked = await page.$eval(
      'input[name="dieta"][value="sin-gluten"]',
      (element) => element.checked,
    );

    // Assert
    expect(dinnerChecked).toBe(true);
    expect(glutenChecked).toBe(true);
  });

  it('lists every card without JavaScript and hides filter controls', async () => {
    // Arrange
    const page = await browser.newPage();
    await page.setViewport(PHONE);
    await page.setJavaScriptEnabled(false);

    // Act
    const response = await page.goto(`http://127.0.0.1:4322${SITE_PATH}`, { waitUntil: 'load' });
    const cards = await page.$$('[data-result-slug]');
    const formHidden = await page.evaluate(() => {
      const element = document.querySelector<HTMLFormElement>('#recipe-filters');
      return element?.hidden ?? false;
    });

    // Assert
    if (response === null) {
      throw new Error('No no-JavaScript response');
    }
    expect([200, 304]).toContain(response.status());
    expect(cards.length).toBeGreaterThan(0);
    expect(formHidden).toBe(true);
  });
});
