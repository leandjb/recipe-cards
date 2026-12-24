// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { initIngredientChecklist } from '../../../src/client/ingredient-checklist';
import { checklistKey } from '../../../src/lib/storage/keys';

describe('Ingredient checklist', () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = `
      <input type="checkbox" data-ingredient-id="pollo" />
      <input type="checkbox" data-ingredient-id="cacao" />
    `;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('restores checked ids and persists changes', () => {
    // Arrange
    const slug = 'pollo-con-mole';
    sessionStorage.setItem(checklistKey(slug), '["pollo","cacao"]');

    // Act
    initIngredientChecklist(slug, document);
    const pollo = document.querySelector<HTMLInputElement>('input[data-ingredient-id="pollo"]');
    const cacao = document.querySelector<HTMLInputElement>('input[data-ingredient-id="cacao"]');
    if (cacao === null) {
      throw new Error('Cacao checkbox not found');
    }
    cacao.checked = false;
    cacao.dispatchEvent(new Event('change', { bubbles: true }));

    // Assert
    if (pollo === null) {
      throw new Error('Pollo checkbox not found');
    }
    expect(pollo.checked).toBe(true);
    expect(cacao.checked).toBe(false);
    expect(JSON.parse(sessionStorage.getItem(checklistKey(slug)) ?? '[]')).toEqual(['pollo']);
  });

  it('starts empty when stored JSON is malformed', () => {
    // Arrange
    const slug = 'pollo-con-mole';
    sessionStorage.setItem(checklistKey(slug), '{bad json');

    // Act
    initIngredientChecklist(slug, document);
    const checked = [
      ...document.querySelectorAll<HTMLInputElement>('input[data-ingredient-id]:checked'),
    ];

    // Assert
    expect(checked).toEqual([]);
  });
});
