import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import { parseRecipePage } from '../../../../src/tools/importer/recipe-page';

const parse = (slug: string) => {
  const html = readFileSync(
    join(process.cwd(), 'tests/fixtures/medlineplus/recipes', `${slug}.html`),
    'utf8',
  );
  return parseRecipePage(html, slug);
};

const FOOD_HERO = 'H\u00e9roe de Alimentos';

describe('parseRecipePage with JSON-LD', () => {
  it('extracts the fields with durations in minutes', () => {
    // Arrange
    const slug = 'pollo-con-mole';

    // Act
    const page = parse(slug);

    // Assert
    expect(page).toMatchObject({
      slug,
      url: 'https://medlineplus.gov/spanish/recetas/pollo-con-mole/',
      title: 'Pollo con mole',
      author: FOOD_HERO,
      prepMinutes: 20,
      cookMinutes: 45,
      servings: 7,
      carbohydratesPerServingGrams: 10,
      imageUrl: 'https://medlineplus.gov/images/recipe_chickenmole_fb.jpg',
    });
    expect(page.description).toMatch(/^El mole es un platillo mexicano tradicional/);
    expect(page.ingredients).toHaveLength(11);
    expect(page.ingredients[0]).toBe('1 pollo entero (3 a 4 libras)');
    expect(page.instructions).toHaveLength(10);
    expect(page.instructions[0]).toBe('L\u00e1vese las manos con agua y con jab\u00f3n.');
  });

  it('returns null carbohydrates when the page has no nutrition value', () => {
    // Arrange
    const slug = 'tarta-de-manzana';

    // Act
    const page = parse(slug);

    // Assert
    expect(page.carbohydratesPerServingGrams).toBeNull();
    expect(page.servings).toBe(20);
    expect(page.author).toBe('Instituto Nacional del Coraz\u00f3n, los Pulmones y la Sangre');
  });

  it('falls back to the markup for an invalid duration', () => {
    // Arrange
    const slug = 'hojuelas-de-avena-remojadas-durante-la-noche-para-uno';

    // Act
    const page = parse(slug);

    // Assert
    expect(page).toMatchObject({
      prepMinutes: 15,
      cookMinutes: 0,
      servings: 1,
      carbohydratesPerServingGrams: 46,
    });
  });

  it('prefers the og:image share image over a malformed JSON-LD image', () => {
    // Arrange
    const slug = 'pan-integral-rapido';

    // Act
    const page = parse(slug);

    // Assert
    expect(page.imageUrl).toBe('https://medlineplus.gov/images/recipe_quickbrownbread_fb.jpg');
  });
});

describe('parseRecipePage without JSON-LD', () => {
  it('extracts the same fields from the markup and og:image', () => {
    // Arrange
    const slug = 'barquitos-de-calabacita';

    // Act
    const page = parse(slug);

    // Assert
    expect(page).toEqual({
      slug,
      url: 'https://medlineplus.gov/spanish/recetas/barquitos-de-calabacita/',
      title: 'Barquitos de calabacita',
      description:
        'Esta receta de barquitos de calabacita no tiene carne y es una gran opci\u00f3n para comer m\u00e1s verduras.',
      author: FOOD_HERO,
      prepMinutes: 10,
      cookMinutes: 30,
      servings: 6,
      carbohydratesPerServingGrams: 4,
      ingredients: [
        '2 calabacitas medianas o 3 calabacitas peque\u00f1as',
        '1/2 taza de salsa de tomate para pasta',
        '1/2 taza de queso mozzarella rallado',
        '2 cucharadas de queso parmesano',
      ],
      instructions: expect.any(Array) as unknown,
      imageUrl: 'https://medlineplus.gov/images/recipe_zucchinipizzaboats_fb.jpg',
    });
    expect(page.instructions).toHaveLength(6);
    expect(page.instructions[1]).toBe('Precaliente el horno a 350 \u00b0F.');
  });

  it('uses the lower bound of an hour range in the markup', () => {
    // Arrange
    const slug = 'pollo-en-salsa';

    // Act
    const page = parse(slug);

    // Assert
    expect(page).toMatchObject({
      prepMinutes: 5,
      cookMinutes: 360,
      servings: 12,
      carbohydratesPerServingGrams: 3,
    });
    expect(page.ingredients).toHaveLength(2);
    expect(page.instructions).toHaveLength(5);
  });

  it('reads grouped lists with their labels and stops at the notes', () => {
    // Arrange
    const slug = 'pastel-de-polenta-con-queso';

    // Act
    const page = parse(slug);

    // Assert
    expect(page.ingredients).toHaveLength(19);
    expect(page.ingredients[0]).toBe('Relleno:');
    expect(page.ingredients[12]).toBe('Cubierta:');
    expect(page.ingredients[18]).toBe('1 taza de queso tipo cheddar rallado');
    expect(page.instructions).toHaveLength(9);
    expect(page.instructions[8]).toBe('Refrigere las sobras dentro de las siguientes 2 horas.');
  });
});
