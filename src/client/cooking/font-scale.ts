import { copy } from '../../lib/copy/es-co.ts';
import {
  canDecrease,
  canIncrease,
  decrease,
  increase,
  parseStoredLevel,
  toPercent,
  type FontScaleLevel,
} from '../../lib/cooking/font-scale.ts';
import { fontScaleKey } from '../../lib/storage/keys.ts';

export const initFontScale = (root: Document | HTMLElement = document): void => {
  const page =
    root instanceof HTMLElement && root.matches('[data-cooking-root]')
      ? root
      : root.querySelector<HTMLElement>('[data-cooking-root]');
  if (page === null) {
    return;
  }

  const smaller = page.querySelector<HTMLButtonElement>('[data-font-smaller]');
  const larger = page.querySelector<HTMLButtonElement>('[data-font-larger]');
  const status = page.querySelector<HTMLElement>('[data-cooking-font-status]');
  let level = parseStoredLevel(localStorage.getItem(fontScaleKey()));

  const render = (): void => {
    page.style.setProperty('--cooking-scale', String(level));
    if (smaller !== null) {
      smaller.disabled = !canDecrease(level);
    }
    if (larger !== null) {
      larger.disabled = !canIncrease(level);
    }
    if (status !== null) {
      status.textContent = copy.cooking.fontStatus(toPercent(level));
    }
  };

  const store = (nextLevel: FontScaleLevel): void => {
    level = nextLevel;
    localStorage.setItem(fontScaleKey(), String(level));
    render();
  };

  smaller?.addEventListener('click', () => {
    if (canDecrease(level)) {
      store(decrease(level));
    }
  });
  larger?.addEventListener('click', () => {
    if (canIncrease(level)) {
      store(increase(level));
    }
  });

  render();
};
