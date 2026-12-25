import type { Browser } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tokens } from '../../src/lib/design/tokens';
import { matches, type FilterIndexEntry, type FilterSelection } from '../../src/lib/filters/match';
import { CATALOG_PAGE_SIZE } from '../../src/lib/filters/pagination';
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

const NO_SELECTION: FilterSelection = {
  mealTypes: [],
  diets: [],
  mainFlavors: [],
  equipment: [],
  difficulty: [],
};

const firstPage = (index: FilterIndexEntry[], selection: Partial<FilterSelection>) =>
  index
    .filter((entry) => matches(entry, { ...NO_SELECTION, ...selection }))
    .slice(0, CATALOG_PAGE_SIZE)
    .map((entry) => entry.slug);

const visibleSlugs = async (page: import('puppeteer-core').Page): Promise<string[]> =>
  page.$$eval('li[data-result-slug]', (cards) =>
    cards
      .filter((card) => card.getAttribute('hidden') === null)
      .map((card) => card.getAttribute('data-result-slug') ?? ''),
  );

const statusText = async (page: import('puppeteer-core').Page): Promise<string> =>
  page.$eval('[role="status"]', (element) => element.textContent.replace(/\s+/g, ' ').trim());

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

  it('shows the first page of every card on load', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);

    // Act
    const visible = await visibleSlugs(page);
    const status = await statusText(page);

    // Assert
    expect(visible).toEqual(index.slice(0, CATALOG_PAGE_SIZE).map((entry) => entry.slug));
    expect(status).toBe(
      `Mostrando 1 a ${String(CATALOG_PAGE_SIZE)} de ${String(index.length)} recetas`,
    );
  });

  it('filters by dinner and gluten-free and keeps the selection on reload', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);
    const selection = { mealTypes: ['dinner'], diets: ['gluten-free'] };
    const total = index.filter((entry) => matches(entry, { ...NO_SELECTION, ...selection })).length;

    // Act
    await setChip(page, 'input[name="comida"][value="cena"]', true);
    await setChip(page, 'input[name="dieta"][value="sin-gluten"]', true);
    const visible = await visibleSlugs(page);
    const status = await statusText(page);
    await page.reload({ waitUntil: 'load' });
    const afterReload = await visibleSlugs(page);

    // Assert
    expect(visible).toEqual(firstPage(index, selection));
    expect(afterReload).toEqual(visible);
    expect(status).toContain(` de ${String(total)} `);
    expect(new URL(page.url()).searchParams.get('comida')).toBe('cena');
    expect(new URL(page.url()).searchParams.get('dieta')).toBe('sin-gluten');
  });

  it('uses equipment subsets and clears to the first page', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);
    await setChip(page, 'input[name="comida"][value="cena"]', true);
    await setChip(page, 'input[name="dieta"][value="sin-gluten"]', true);

    // Act
    await page.click('#clear-filters');
    await setChip(page, 'input[name="cocina"][value="microondas"]', true);
    const visible = await visibleSlugs(page);
    await page.click('#clear-filters');
    const afterClear = await visibleSlugs(page);

    // Assert
    expect(visible).toEqual(firstPage(index, { equipment: ['microwave'] }));
    expect(afterClear).toEqual(firstPage(index, {}));
    expect(new URL(page.url()).search).toBe('');
  });

  it('shows only recipes that use the air fryer and no no-cook recipe', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);
    const matching = index.filter((entry) =>
      matches(entry, { ...NO_SELECTION, equipment: ['air-fryer'] }),
    );

    // Act
    await setChip(page, 'input[name="cocina"][value="freidora-de-aire"]', true);
    const visible = await visibleSlugs(page);
    const status = await statusText(page);

    // Assert
    expect(visible.length).toBeGreaterThan(0);
    for (const slug of visible) {
      const options = index.find((entry) => entry.slug === slug)?.equipmentOptions ?? [];
      expect(options.some((option) => option.includes('air-fryer'))).toBe(true);
      expect(options.some((option) => option.length === 0)).toBe(false);
    }
    expect(status).toContain(` de ${String(matching.length)} `);
  });

  it('pages forward, keeps the page on reload and focuses the heading', async () => {
    // Arrange
    const { page } = await openPage(browser, SITE_PATH, PHONE);
    const index = await readIndex(page);

    // Act
    await page.click('#catalog-next');
    const visible = await visibleSlugs(page);
    const focused = await page.evaluate(() => document.activeElement?.textContent.trim());
    const pageParam = new URL(page.url()).searchParams.get('pagina');
    await page.reload({ waitUntil: 'load' });
    const afterReload = await visibleSlugs(page);

    // Assert
    expect(visible).toEqual(
      index.slice(CATALOG_PAGE_SIZE, CATALOG_PAGE_SIZE * 2).map((entry) => entry.slug),
    );
    expect(pageParam).toBe('2');
    expect(afterReload).toEqual(visible);
    expect(focused).toBe('Recetas saludables');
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

    const clearButtons = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button')]
        .filter((button) => button.textContent.trim() === 'Quitar filtros')
        .map((button) => button.getBoundingClientRect().height > 0),
    );
    await page.click('#clear-filters');
    const afterClear = await visibleSlugs(page);

    // Assert
    expect(emptyHidden).toBe(false);
    expect(clearButtons).toEqual([true]);
    expect(afterClear).toEqual(firstPage(index, {}));
    expect(new URL(page.url()).search).toBe('');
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

    if (response === null) {
      throw new Error('No no-JavaScript response');
    }
    expect([200, 304]).toContain(response.status());
    const hiddenCards = await page.$$('li[data-result-slug][hidden]');
    const paginationShown = await page.evaluate(
      () =>
        getComputedStyle(
          document.querySelector('nav[aria-label="P\u00e1ginas de recetas"]') as Element,
        ).display !== 'none',
    );

    // Assert
    expect(cards.length).toBeGreaterThan(0);
    expect(hiddenCards).toHaveLength(0);
    expect(paginationShown).toBe(false);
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
      const photos = await page.$$eval(
        'li[data-result-slug]:not([hidden]) .recipe-card img',
        (images) =>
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
