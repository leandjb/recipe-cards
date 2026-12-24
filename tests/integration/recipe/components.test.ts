import { describe, expect, it } from 'vitest';
import RecipeHero from '../../../src/components/recipe/RecipeHero.astro';
import RecipeFacts from '../../../src/components/recipe/RecipeFacts.astro';
import RecipeOrigin from '../../../src/components/recipe/RecipeOrigin.astro';
import IngredientChecklist from '../../../src/components/recipe/IngredientChecklist.astro';
import RecipeSteps from '../../../src/components/recipe/RecipeSteps.astro';
import RecipeNotes from '../../../src/components/recipe/RecipeNotes.astro';
import SourceAttribution from '../../../src/components/recipe/SourceAttribution.astro';
import { buildRecipe } from '../../helpers/builders/recipe';
import { tagsOf, tagsWhere } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

describe('Recipe components', () => {
  it('renders the eager hero photo and credit', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(RecipeHero, {
      props: { recipe, slug: 'pollo-con-mole' },
    });
    const images = tagsOf(html, 'img');

    // Assert
    expect(images).toHaveLength(1);
    expect(images[0]?.['alt']).toBe(recipe.photo.alt);
    expect(images[0]?.['fetchpriority']).toBe('high');
    expect(images[0]?.['loading']).toBe('eager');
    expect(html).toContain(`Foto: ${recipe.photo.credit}`);
  });

  it('renders recipe facts for difficulty, time, methods and alternatives', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(RecipeFacts, { props: { recipe } });

    // Assert
    expect(html).toContain('Media');
    expect(html).toContain('1 hora y 5 minutos');
    expect(html).toContain('Hervido');
    expect(html).toContain('Guisado');
    expect(html).toContain('Cocine el pollo');
  });

  it('renders origin and the new-tab link notice', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(RecipeOrigin, {
      props: { origin: recipe.origin },
    });
    const links = tagsWhere(html, 'a', {
      target: '_blank',
      rel: 'noopener noreferrer',
    });

    // Assert
    expect(html).toContain('Puebla');
    expect(html).toContain('M\u00e9xico');
    expect(links).toHaveLength(1);
    expect(html).toContain('se abre en otra pesta\u00f1a');
  });

  it('renders the ingredient checklist title and formatted labels', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(IngredientChecklist, {
      props: { ingredients: recipe.ingredients },
    });

    // Assert
    expect(html).toContain('Ingredientes para 1 persona');
    expect(html).toContain('250 gramos de presas de pollo sin piel');
    expect(html).toContain('2 presas medianas');
    expect(html).toContain('una pizca');
  });

  it('renders ordered steps, duration hints and typed notes', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(RecipeSteps, {
      props: { steps: recipe.steps },
    });
    const lists = tagsOf(html, 'ol');

    // Assert
    expect(lists).toHaveLength(1);
    expect(html).toContain('30 minutos');
    expect(html).toContain('Cocina segura');
  });

  it('renders general notes in order', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(RecipeNotes, {
      props: { notes: recipe.notes },
    });

    // Assert
    expect(html).toContain('Cocina segura');
    expect(html).toContain('Para guardar');
  });

  it('renders MedlinePlus attribution and the report link', async () => {
    // Arrange
    const recipe = buildRecipe();

    // Act
    const html = await renderComponent(SourceAttribution, {
      props: {
        recipe,
        slug: 'pollo-con-mole',
        pageUrl: 'https://leandjb.github.io/recipe-cards/recetas/pollo-con-mole/',
      },
    });

    // Assert
    expect(html).toContain('MedlinePlus');
    expect(html).toContain(recipe.source.author);
    expect(html).toContain(recipe.source.url);
    expect(html).toContain('Reportar un error en esta receta');
  });
});
