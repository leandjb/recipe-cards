import { describe, it, expect } from 'vitest';
import { appliancesRule } from '../../../../../src/lib/recipe/rules/appliances';
import { contentRules } from '../../../../../src/lib/recipe/rules';
import { buildRecipe, parseRecipe } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

describe('appliances rule', () => {
  it('rejects a step that mentions the air fryer without an air-fried method', () => {
    // Arrange
    const raw = buildRecipe();
    raw.steps[1] = { ...raw.steps[1], text: 'Termine el pollo en la freidora de aire.' };

    // Act
    const issues = appliancesRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['steps.1.text']);
  });

  it('rejects an air-fried alternative whose texts never mention the air fryer', () => {
    // Arrange
    const raw = buildRecipe();
    raw.alternatives.push({
      replaces: 'stewed',
      method: 'air-fried',
      minutes: 20,
      text: 'Cocine el pollo en otro aparato.',
    });

    // Act
    const issues = appliancesRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['alternatives.1.method']);
  });

  it('rejects a microwaved method with no microwave text', () => {
    // Arrange
    const raw = buildRecipe();
    raw.methods = ['boiled', 'microwaved'];

    // Act
    const issues = appliancesRule(parseRecipe(raw), context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['methods.1']);
  });

  it.each([['Cocine en la olla a presion.'], ['Olla a presi\u00f3n por 15 minutos.']])(
    'recognizes "%s" as a pressure cooker mention',
    (text) => {
      // Arrange
      const raw = buildRecipe();
      raw.alternatives = [];
      raw.steps[1] = { ...raw.steps[1], text };

      // Act
      const issues = appliancesRule(parseRecipe(raw), context);

      // Assert
      expect(issues.map((issue) => issue.path)).toEqual(['steps.1.text']);
    },
  );

  it('allows a note that mentions the microwave without a microwaved method', () => {
    // Arrange
    const raw = buildRecipe();
    raw.notes[1] = { type: 'storage', text: 'Recaliente en el microondas.' };

    // Act
    const issues = appliancesRule(parseRecipe(raw), context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('accepts a consistent air-fryer alternative', () => {
    // Arrange
    const raw = buildRecipe();
    raw.alternatives = [
      {
        replaces: 'stewed',
        method: 'air-fried',
        minutes: 20,
        text: 'Cocine el pollo en la freidora de aire 20 minutos.',
      },
    ];

    // Act
    const issues = appliancesRule(parseRecipe(raw), context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('is registered with the content rules', () => {
    // Arrange
    // Act
    const rules = contentRules;

    // Assert
    expect(rules).toContain(appliancesRule);
  });
});
