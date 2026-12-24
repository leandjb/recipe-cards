import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AxePuppeteer } from '@axe-core/puppeteer';
import type { Page } from 'puppeteer-core';
import { expect } from 'vitest';
import { tokens } from '../../../src/lib/design/tokens';
import {
  findFocusRingProblems,
  findSmallTouchTargets,
  findVisiblePrimaryActions,
  hexToRgb,
} from './dom-audits';

const WCAG_22_A_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const artifactsDir = fileURLToPath(new URL('../../e2e/.artifacts/', import.meta.url));

const slugify = (label: string): string =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Saves a full-page screenshot as failure evidence, then rethrows the assertion error.
const withFailureScreenshot = async (page: Page, check: () => Promise<void>): Promise<void> => {
  try {
    await check();
  } catch (error) {
    mkdirSync(artifactsDir, { recursive: true });
    const name = slugify(expect.getState().currentTestName ?? 'e2e-failure');
    await page.screenshot({
      path: join(artifactsDir, `${name}-${String(Date.now())}.png`),
      fullPage: true,
    });
    throw error;
  }
};

export const expectNoA11yViolations = (page: Page): Promise<void> =>
  withFailureScreenshot(page, async () => {
    const results = await new AxePuppeteer(page).withTags(WCAG_22_A_AA_TAGS).analyze();
    expect(
      results.violations.map(
        (violation) =>
          `${violation.id}: ${violation.help} ${violation.nodes
            .map((node) => node.target.join(' '))
            .join('; ')}`,
      ),
    ).toEqual([]);
  });

export const expectNoHorizontalOverflow = (page: Page): Promise<void> =>
  withFailureScreenshot(page, async () => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

const TOUCH_TARGET_MIN_PX = 48;
const MAX_TAB_PRESSES = 100;
const STYLE_GUIDE_PATH = '/guia-de-estilo/';

// Calls a self-contained audit from dom-audits.ts inside the page. The first argument is a
// page-side expression such as `document`; the rest are serialized as JSON.
const runAudit = async <T>(
  page: Page,
  audit: (...args: never[]) => T,
  root: 'document' | 'document.activeElement',
  ...args: unknown[]
): Promise<T> => {
  const rest = args.map((arg) => `, ${JSON.stringify(arg)}`).join('');
  return (await page.evaluate(`(${audit.toString()})(${root}${rest})`)) as T;
};

export const expectTouchTargets = (page: Page): Promise<void> =>
  withFailureScreenshot(page, async () => {
    const small = await runAudit(page, findSmallTouchTargets, 'document', TOUCH_TARGET_MIN_PX);
    expect(small).toEqual([]);
  });

// The style guide shows every variant, so it is the only page allowed several primary buttons.
export const expectAtMostOnePrimaryAction = (page: Page): Promise<void> =>
  withFailureScreenshot(page, async () => {
    if (new URL(page.url()).pathname.endsWith(STYLE_GUIDE_PATH)) {
      return;
    }
    const primary = await runAudit(page, findVisiblePrimaryActions, 'document');
    expect(primary.length, `primary actions: ${primary.join(', ')}`).toBeLessThanOrEqual(1);
  });

// Tabs from the top of the page until the element is focused, then checks its outline.
export const expectFocusRing = (page: Page, selector: string): Promise<void> =>
  withFailureScreenshot(page, async () => {
    await page.evaluate(() => {
      (document.activeElement as HTMLElement | null)?.blur();
    });
    let focused = false;
    for (let press = 0; press < MAX_TAB_PRESSES && !focused; press += 1) {
      await page.keyboard.press('Tab');
      focused = await page.$eval(selector, (element) => element === document.activeElement);
    }
    expect(focused, `${selector} never received keyboard focus`).toBe(true);
    const problems = await runAudit(
      page,
      findFocusRingProblems,
      'document.activeElement',
      hexToRgb(tokens.color.focus),
    );
    expect(problems).toEqual([]);
  });
