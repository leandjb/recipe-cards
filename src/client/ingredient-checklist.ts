import { checklistKey } from '../lib/storage/keys.ts';

const readCheckedIds = (slug: string): string[] => {
  try {
    const value = JSON.parse(sessionStorage.getItem(checklistKey(slug)) ?? '[]') as unknown;
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
};

export const initIngredientChecklist = (
  slug: string,
  root: Document | HTMLElement = document,
): void => {
  const inputs = [...root.querySelectorAll<HTMLInputElement>('input[data-ingredient-id]')];
  const checked = new Set(readCheckedIds(slug));

  for (const input of inputs) {
    const id = input.dataset['ingredientId'];
    input.checked = id !== undefined && checked.has(id);
  }

  const persist = (): void => {
    const ids = inputs
      .filter((input) => input.checked)
      .map((input) => input.dataset['ingredientId'])
      .filter((id): id is string => id !== undefined);
    sessionStorage.setItem(checklistKey(slug), JSON.stringify(ids));
  };

  for (const input of inputs) {
    input.addEventListener('change', persist);
  }
};

export const initializeIngredientChecklist = initIngredientChecklist;
