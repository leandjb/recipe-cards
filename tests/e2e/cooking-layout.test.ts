import type { Browser, Page } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  expectAtMostOnePrimaryAction,
  expectNoA11yViolations,
  expectNoHorizontalOverflow,
  expectTouchTargets,
} from '../helpers/e2e/assertions';
import { launchBrowser, openPage, SITE_PATH } from '../helpers/e2e/page';

const readSlugs = async (page: Page): Promise<string[]> =>
  page.$$eval('[data-result-slug]', (cards) =>
    cards
      .map((card) => card.getAttribute('data-result-slug'))
      .filter((slug): slug is string => slug !== null),
  );

const findLongestStep = async (browser: Browser): Promise<{ slug: string; stepIndex: number }> => {
  const { page } = await openPage(browser, SITE_PATH, { width: 390, height: 844 });
  const slugs = await readSlugs(page);
  let longest = { slug: '', stepIndex: 0, length: 0 };

  for (const slug of slugs) {
    await page.goto(`http://127.0.0.1:4322${SITE_PATH}recetas/${slug}/cocinar/`, {
      waitUntil: 'load',
    });
    const result = await page.evaluate(() => {
      const steps = [...document.querySelectorAll<HTMLElement>('section.step')];
      const longestStep = steps
        .map((step, index) => ({
          index,
          length: (step.querySelector('.step__text')?.textContent ?? '').length,
        }))
        .sort((left, right) => right.length - left.length)[0];
      return longestStep ?? { index: 0, length: 0 };
    });
    if (result.length > longest.length) {
      longest = { slug, stepIndex: result.index, length: result.length };
    }
  }

  await page.close();
  if (longest.slug === '') {
    throw new Error('No longest built cooking step was found');
  }
  return { slug: longest.slug, stepIndex: longest.stepIndex };
};

describe('cooking mode layout', () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  it('puts navigation below portrait content and at the side in landscape', async () => {
    // Arrange
    const portrait = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, {
      width: 390,
      height: 844,
    });
    const landscape = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, {
      width: 844,
      height: 390,
    });

    // Act
    const portraitBoxes = await portrait.page.evaluate(() => {
      const content = document.querySelector<HTMLElement>('.cooking-page__content');
      const nav = document.querySelector<HTMLElement>('.cooking-page__nav');
      const contentBox = content?.getBoundingClientRect();
      const navBox = nav?.getBoundingClientRect();
      return {
        content:
          contentBox === undefined ? null : { top: contentBox.top, bottom: contentBox.bottom },
        nav: navBox === undefined ? null : { top: navBox.top, bottom: navBox.bottom },
      };
    });
    const landscapeBoxes = await landscape.page.evaluate(() => {
      const content = document.querySelector<HTMLElement>('.cooking-page__content');
      const previous = document.querySelector<HTMLElement>('.cooking-page__previous');
      const next = document.querySelector<HTMLElement>('.cooking-page__next');
      const contentBox = content?.getBoundingClientRect();
      const previousBox = previous?.getBoundingClientRect();
      const nextBox = next?.getBoundingClientRect();
      return {
        content:
          contentBox === undefined ? null : { left: contentBox.left, right: contentBox.right },
        previous:
          previousBox === undefined ? null : { left: previousBox.left, right: previousBox.right },
        next: nextBox === undefined ? null : { left: nextBox.left, right: nextBox.right },
      };
    });

    // Assert
    expect(portraitBoxes.nav?.top).toBeGreaterThanOrEqual(portraitBoxes.content?.bottom ?? 0);
    expect(landscapeBoxes.previous?.right).toBeLessThanOrEqual(landscapeBoxes.content?.left ?? 844);
    expect(landscapeBoxes.next?.left).toBeGreaterThanOrEqual(landscapeBoxes.content?.right ?? 0);
  });

  it('keeps the longest step at 200 percent within portrait and landscape viewports', async () => {
    // Arrange
    const longest = await findLongestStep(browser);
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 568, height: 320 },
    ]) {
      const { page } = await openPage(
        browser,
        `${SITE_PATH}recetas/${longest.slug}/cocinar/#paso-${String(longest.stepIndex + 1)}`,
        viewport,
      );

      // Act
      for (let count = 0; count < 4; count += 1) {
        await page.click('[data-font-larger]');
      }
      await expectNoHorizontalOverflow(page);
      const controlsInside = await page.evaluate(() => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const offenders = [...document.querySelectorAll<HTMLElement>('a[href], button')]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.width > 0 && box.height > 0;
          })
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return !(box.left >= 0 && box.top >= 0 && box.right <= width && box.bottom <= height);
          })
          .map((element) => element.textContent.trim());
        return { inside: offenders.length === 0, offenders };
      });

      // Assert
      expect(controlsInside.inside, controlsInside.offenders.join(', ')).toBe(true);
      await page.close();
    }
  });

  it('keeps controls outside emulated safe-area bands', async () => {
    // Arrange
    const landscape = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, {
      width: 844,
      height: 390,
    });
    await landscape.page.addStyleTag({
      content: ':root { --safe-left: 44px; --safe-right: 44px; }',
    });

    const portrait = await openPage(browser, `${SITE_PATH}recetas/pollo-con-mole/cocinar/`, {
      width: 390,
      height: 844,
    });
    await portrait.page.addStyleTag({
      content: ':root { --safe-top: 44px; --safe-bottom: 44px; }',
    });

    // Act
    const landscapeOutside = await landscape.page.evaluate(() => {
      const controls = [...document.querySelectorAll<HTMLElement>('a[href], button')].filter(
        (element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && box.height > 0;
        },
      );
      return controls.some((element) => {
        const box = element.getBoundingClientRect();
        return box.left < 44 || box.right > window.innerWidth - 44;
      });
    });
    const portraitOutside = await portrait.page.evaluate(() => {
      const controls = [...document.querySelectorAll<HTMLElement>('a[href], button')].filter(
        (element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && box.height > 0;
        },
      );
      return controls.some((element) => {
        const box = element.getBoundingClientRect();
        return box.top < 44 || box.bottom > window.innerHeight - 44;
      });
    });

    // Assert
    expect(landscapeOutside).toBe(false);
    expect(portraitOutside).toBe(false);
  });

  it('passes cooking audits at the four required viewports', async () => {
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 844, height: 390 },
      { width: 1024, height: 768 },
    ]) {
      // Arrange
      const { page } = await openPage(
        browser,
        `${SITE_PATH}recetas/pollo-con-mole/cocinar/`,
        viewport,
      );

      // Act & Assert
      await expectNoA11yViolations(page);
      await expectNoHorizontalOverflow(page);
      await expectTouchTargets(page);
      await expectAtMostOnePrimaryAction(page);
      await page.close();
    }
  });
});
