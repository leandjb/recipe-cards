import type { Browser } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tokens } from '../../src/lib/design/tokens';
import { matches, type FilterIndexEntry } from '../../src/lib/filters/match';
import { expectFocusRing } from '../helpers/e2e/assertions';
import { hexToRgb } from '../helpers/e2e/dom-audits';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const EDITORIAL_VIEWPORTS = [
  ['phone', PHONE],
  ['desktop', DESKTOP],
] as const;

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

  describe.each(EDITORIAL_VIEWPORTS)('editorial styles on %s', (_name, viewport) => {
    it('draws cards without border, background or shadow', async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act
      const styles = await page.$$eval('.recipe-card', (cards) =>
        cards.map((card) => {
          const style = getComputedStyle(card);
          return {
            border: style.borderTopWidth,
            background: style.backgroundColor,
            shadow: style.boxShadow,
          };
        }),
      );

      // Assert
      expect(styles.length).toBeGreaterThan(0);
      for (const style of styles) {
        expect(style).toEqual({ border: '0px', background: 'rgba(0, 0, 0, 0)', shadow: 'none' });
      }
    });

    it('rounds every card photo with the media radius at a 4:3 ratio', async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act
      const photos = await page.$$eval('.recipe-card img', (images) =>
        images.map((image) => {
          const box = image.getBoundingClientRect();
          return {
            radius: getComputedStyle(image).borderTopLeftRadius,
            ratio: box.width / box.height,
          };
        }),
      );

      // Assert
      expect(photos.length).toBeGreaterThan(0);
      for (const photo of photos) {
        expect(photo.radius).toBe('12px');
        expect(photo.ratio).toBeGreaterThan((4 / 3) * 0.99);
        expect(photo.ratio).toBeLessThan((4 / 3) * 1.01);
      }
    });

    it('sets the card title in the display typeface and the meta line muted', async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act
      const styles = await page.$eval('.recipe-card', (card) => ({
        titleFont: getComputedStyle(card.querySelector('.recipe-card__title-link') as Element)
          .fontFamily,
        metaColor: getComputedStyle(card.querySelector('.recipe-card__meta') as Element).color,
      }));

      // Assert
      expect(styles.titleFont.startsWith('"Fraunces Variable"')).toBe(true);
      expect(styles.metaColor).toBe(hexToRgb(tokens.color.textMuted));
    });

    it('thickens the title underline and shows a focus ring on a focused card link', async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);
      const selector = '.recipe-card__title-link';

      // Act
      await expectFocusRing(page, selector);
      const thickness = await page.$eval(selector, (link) =>
        Number.parseFloat(getComputedStyle(link).textDecorationThickness),
      );

      // Assert
      expect(thickness).toBeGreaterThanOrEqual(2);
    });

    it('separates filter groups with hairline rules and draws no filter box', async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act
      const result = await page.evaluate(() => {
        const groups = [...document.querySelectorAll('.catalog-filters details')].map((group) => {
          const style = getComputedStyle(group);
          return { width: style.borderBottomWidth, color: style.borderBottomColor };
        });
        const form = getComputedStyle(document.querySelector('.catalog-filters') as Element);
        return { groups, formBorder: form.borderTopWidth, formBackground: form.backgroundColor };
      });

      // Assert
      const rule = { width: '1px', color: hexToRgb(tokens.color.rule) };
      expect(result.groups.slice(0, -1)).toEqual(result.groups.slice(0, -1).map(() => rule));
      expect(result.groups.length).toBeGreaterThan(1);
      expect(result.groups.at(-1)?.width).toBe('0px');
      expect(result.formBorder).toBe('0px');
      expect(result.formBackground).toBe('rgba(0, 0, 0, 0)');
    });

    it('gives every chip the pill radius', async () => {
      // Arrange
      const { page } = await openPage(browser, SITE_PATH, viewport);

      // Act
      const result = await page.evaluate(() => {
        const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
        return {
          expected: `${String(rootSize * 999)}px`,
          radii: [...document.querySelectorAll('.chip')].map(
            (chip) => getComputedStyle(chip).borderTopLeftRadius,
          ),
        };
      });

      // Assert
      expect(result.radii.length).toBeGreaterThan(0);
      for (const radius of result.radii) {
        expect(radius).toBe(result.expected);
      }
    });
  });
});
