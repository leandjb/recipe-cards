// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { initCookingPage } from '../../../src/client/cooking/cooking-page';
import { copy } from '../../../src/lib/copy/es-co';
import { checklistKey } from '../../../src/lib/storage/keys';

const requireElement = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (element === null) {
    throw new Error(`Missing test element: ${selector}`);
  }
  return element;
};

const requireButton = (selector: string): HTMLButtonElement =>
  requireElement(selector) as HTMLButtonElement;

const requireInput = (selector: string): HTMLInputElement =>
  requireElement(selector) as HTMLInputElement;

const requireProgress = (selector: string): HTMLProgressElement =>
  requireElement(selector) as HTMLProgressElement;

describe('Cooking page controller', () => {
  beforeEach(() => {
    sessionStorage.clear();
    window.history.replaceState({}, '', '/');
    document.body.innerHTML = `
      <main class="cooking-page no-js" data-cooking-root data-recipe-slug="pollo-con-mole">
        <section class="step" id="paso-1" aria-current="step"><h2 tabindex="-1">Paso 1 de 3</h2><input data-ingredient-id="pollo"></section>
        <section class="step" id="paso-2"><h2 tabindex="-1">Paso 2 de 3</h2><input data-ingredient-id="cacao"></section>
        <section class="step" id="paso-3"><h2 tabindex="-1">Paso 3 de 3</h2></section>
        <section class="cooking-page__finish" id="fin"><h2>${copy.cooking.finishedHeading}</h2></section>
        <span data-cooking-progress>Paso 1 de 3</span>
        <progress data-cooking-progress-bar max="3" value="1"></progress>
        <button data-cooking-previous disabled>Anterior</button>
        <button data-cooking-next>Siguiente</button>
      </main>
    `;
  });

  it('opens the fragment step and navigates by buttons and history state', () => {
    // Arrange
    window.history.replaceState({}, '', '#paso-2');
    sessionStorage.setItem(checklistKey('pollo-con-mole'), '["pollo"]');

    // Act
    initCookingPage(document);
    const second = requireElement('section#paso-2');
    const previous = requireButton('[data-cooking-previous]');
    const next = requireButton('[data-cooking-next]');
    const progress = requireElement('[data-cooking-progress]');
    const bar = requireProgress('[data-cooking-progress-bar]');
    previous.click();

    // Assert
    expect(document.querySelector('.no-js')).toBeNull();
    expect(second.getAttribute('aria-current')).toBeNull();
    expect(requireElement('section#paso-1').getAttribute('aria-current')).toBe('step');
    expect(previous.disabled).toBe(true);
    expect(next.textContent.trim()).toBe('Siguiente');
    expect(progress.textContent.trim()).toBe('Paso 1 de 3');
    expect(bar.value).toBe(1);
    expect(window.location.hash).toBe('#paso-1');
  });

  it('moves with arrow and page keys and opens the finish on the last step', () => {
    // Arrange
    initCookingPage(document);
    const previous = requireButton('[data-cooking-previous]');
    const next = requireButton('[data-cooking-next]');

    // Act
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

    // Assert
    expect(previous.disabled).toBe(false);
    expect(next.textContent.trim()).toBe('Terminar');
    expect(requireElement('section#paso-3').getAttribute('aria-current')).toBe('step');
    expect(window.location.hash).toBe('#paso-3');
    next.click();
    expect(requireElement('#fin').getAttribute('aria-current')).toBe('finish');
  });

  it('restores and persists shared checklist state and focuses the active heading', () => {
    // Arrange
    sessionStorage.setItem(checklistKey('pollo-con-mole'), '["pollo"]');

    // Act
    initCookingPage(document);
    const pollo = requireInput('input[data-ingredient-id="pollo"]');
    pollo.dispatchEvent(new Event('change', { bubbles: true }));
    const heading = requireElement('section#paso-1 h2');

    // Assert
    expect(pollo.checked).toBe(true);
    expect(document.activeElement).toBe(heading);
    expect(JSON.parse(sessionStorage.getItem(checklistKey('pollo-con-mole')) ?? '[]')).toEqual([
      'pollo',
    ]);
  });
});
