// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initFontScale } from '../../../src/client/cooking/font-scale';
import { createWakeLock } from '../../../src/client/cooking/wake-lock';
import { copy } from '../../../src/lib/copy/es-co';
import { fontScaleKey } from '../../../src/lib/storage/keys';

const requireElement = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (element === null) {
    throw new Error(`Missing test element: ${selector}`);
  }
  return element;
};

const requireButton = (selector: string): HTMLButtonElement =>
  requireElement(selector) as HTMLButtonElement;

describe('Cooking text size', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = `
      <main data-cooking-root>
        <button data-font-smaller aria-label="${copy.cooking.fontSmaller}"></button>
        <button data-font-larger aria-label="${copy.cooking.fontLarger}"></button>
        <p role="status" data-cooking-font-status>${copy.cooking.fontStatus(100)}</p>
      </main>
    `;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies levels, announces changes, bounds controls and persists', () => {
    // Arrange
    const root = requireElement('[data-cooking-root]');
    const smaller = requireButton('[data-font-smaller]');
    const larger = requireButton('[data-font-larger]');
    const status = requireElement('[data-cooking-font-status]');

    // Act
    initFontScale(root);
    larger.click();
    larger.click();
    larger.click();
    larger.click();

    // Assert
    expect(root.style.getPropertyValue('--cooking-scale')).toBe('2');
    expect(status.textContent.trim()).toBe(copy.cooking.fontStatus(200));
    expect(larger.disabled).toBe(true);
    expect(smaller.disabled).toBe(false);
    expect(localStorage.getItem(fontScaleKey())).toBe('2');
  });

  it('restores a stored level and disables the smallest bound', () => {
    // Arrange
    localStorage.setItem(fontScaleKey(), '1.5');
    const root = requireElement('[data-cooking-root]');

    // Act
    initFontScale(root);
    const smaller = requireButton('[data-font-smaller]');
    const status = requireElement('[data-cooking-font-status]');

    // Assert
    expect(root.style.getPropertyValue('--cooking-scale')).toBe('1.5');
    expect(status.textContent.trim()).toBe(copy.cooking.fontStatus(150));
    expect(smaller.disabled).toBe(false);
  });
});

describe('Screen wake lock', () => {
  it('acquires, re-acquires when visible and releases', async () => {
    // Arrange
    const release = vi.fn().mockResolvedValue(undefined);
    const request = vi.fn().mockResolvedValue({ release });
    const fakeNavigator = { wakeLock: { request } };
    const wakeLock = createWakeLock({ navigator: fakeNavigator, document });
    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      configurable: true,
    });

    // Act
    await wakeLock.acquire();
    document.dispatchEvent(new Event('visibilitychange'));
    await wakeLock.release();

    // Assert
    expect(request).toHaveBeenCalledWith('screen');
    expect(request).toHaveBeenCalledTimes(2);
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('degrades silently when unsupported or rejected', async () => {
    // Arrange
    const error = vi.fn();
    vi.stubGlobal('console', { ...console, error });
    const unsupported = createWakeLock({
      navigator: {},
      document,
    });
    const rejected = createWakeLock({
      navigator: {
        wakeLock: { request: vi.fn().mockRejectedValue(new Error('denied')) },
      },
      document,
    });

    // Act
    await unsupported.acquire();
    await rejected.acquire();

    // Assert
    expect(error).not.toHaveBeenCalled();
  });
});
