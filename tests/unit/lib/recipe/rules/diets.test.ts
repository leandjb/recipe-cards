import { describe, it, expect } from 'vitest';
import { dietRule } from '../../../../../src/lib/recipe/rules/diets';
import { buildRecipe, parseRecipe } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

// A recipe labeled with one diet whose second ingredient has the given name. The chicken of
// the default recipe is replaced, so only the named ingredient can break the label.
const labeled = (diet: string, name: string) => {
  const raw = buildRecipe({ diets: ['low-carb', diet] });
  raw.ingredients[0] = { ...raw.ingredients[0], name: 'ahuyama en cubos' };
  raw.ingredients[1] = { ...raw.ingredients[1], name };
  return parseRecipe(raw);
};

describe('diet rule', () => {
  it.each([
    ['gluten-free', 'harina de trigo'],
    ['gluten-free', 'pan integral'],
    ['gluten-free', 'pasta corta'],
    ['gluten-free', 'fideos'],
    ['gluten-free', 'cusc\u00fas'],
    ['gluten-free', 'cebada perlada'],
    ['gluten-free', 'harina de centeno'],
    ['gluten-free', 'galletas de soda'],
    ['gluten-free', 'tortillas de harina'],
    ['gluten-free', 'salsa de soya'],
    ['gluten-free', 'avena en hojuelas'],
    ['gluten-free', 'cerveza'],
    ['dairy-free', 'queso campesino'],
    ['dairy-free', 'leche descremada'],
    ['dairy-free', 'yogur natural'],
    ['dairy-free', 'crema de leche'],
    ['dairy-free', 'mantequilla'],
    ['dairy-free', 'suero coste\u00f1o'],
    ['dairy-free', 'kumis'],
    ['dairy-free', 'arequipe'],
    ['dairy-free', 'k\u00e9fir'],
    ['vegetarian', 'caldo de pollo'],
    ['vegetarian', 'carne molida de res'],
    ['vegetarian', 'lomo de cerdo'],
    ['vegetarian', 'tocineta'],
    ['vegetarian', 'jam\u00f3n'],
    ['vegetarian', 'salchichas'],
    ['vegetarian', 'chorizo'],
    ['vegetarian', 'pechuga de pavo'],
    ['vegetarian', 'at\u00fan en agua'],
    ['vegetarian', 'filete de salm\u00f3n'],
    ['vegetarian', 'tilapia'],
    ['vegetarian', 'sardinas'],
    ['vegetarian', 'anchoas'],
    ['vegetarian', 'camarones'],
    ['vegetarian', 'mariscos'],
    ['vegetarian', 'pescado blanco'],
    ['vegetarian', 'gelatina sin sabor'],
    ['vegetarian', 'salsa inglesa'],
  ])('rejects a %s recipe with %s', (diet, name) => {
    // Arrange
    const recipe = labeled(diet, name);

    // Act
    const issues = dietRule(recipe, context);

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['ingredients.1.name']);
    expect(issues[0]?.message).toContain(name);
    expect(issues[0]?.message).toContain(diet);
  });

  it.each([
    ['gluten-free', 'harina de ma\u00edz'],
    ['gluten-free', 'pasta sin gluten'],
    ['gluten-free', 'pasta de tomate'],
    ['gluten-free', 'calabaza espagueti'],
    ['dairy-free', 'leche de almendras'],
    ['dairy-free', 'leche de coco'],
    ['dairy-free', 'mantequilla de man\u00ed'],
    ['vegetarian', 'carne de soya'],
    ['vegetarian', 'caldo de verduras'],
  ])('allows a %s recipe with %s', (diet, name) => {
    // Arrange
    const recipe = labeled(diet, name);

    // Act
    const issues = dietRule(recipe, context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('ignores keywords when the recipe does not carry the diet', () => {
    // Arrange
    const recipe = labeled('low-fat', 'queso campesino');

    // Act
    const issues = dietRule(recipe, context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('matches whole words case-insensitively and accent-sensitively', () => {
    // Arrange
    const uppercase = labeled('vegetarian', 'Pollo desmechado');
    const partial = labeled('vegetarian', 'polloncito');
    const accentless = labeled('vegetarian', 'atun');

    // Act
    const results = [uppercase, partial, accentless].map((recipe) => dietRule(recipe, context));

    // Assert
    expect(results.map((issues) => issues.length)).toEqual([1, 0, 0]);
  });
});
