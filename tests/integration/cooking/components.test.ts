import { describe, expect, it } from 'vitest';
import CookingEntry from '../../../src/components/cooking/CookingEntry.astro';
import CookingPage from '../../../src/components/cooking/CookingPage.astro';
import { copy } from '../../../src/lib/copy/es-co';
import { buildRecipe, parseRecipe } from '../../helpers/builders/recipe';
import { tagsOf, tagsWhere } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

describe('Cooking mode components', () => {
  it('renders every step, used ingredients, step notes and the finish section', async () => {
    // Arrange
    const recipe = parseRecipe(buildRecipe());

    // Act
    const html = await renderComponent(CookingPage, {
      props: { recipe, slug: 'pollo-con-mole' },
    });
    const sections = tagsOf(html, 'section');
    const stepSections = tagsWhere(html, 'section', { class: 'step' });
    const finishSections = tagsWhere(html, 'section', { id: 'fin' });

    // Assert
    expect(sections).toHaveLength(3);
    expect(stepSections).toHaveLength(2);
    expect(html).toContain('Paso 1 de 2');
    expect(html).toContain('Paso 2 de 2');
    expect(html).toContain('El pollo est\u00e1 listo');
    expect(html).toContain('Guarde las sobras');
    expect(html).toContain(copy.cooking.finishedHeading);
    expect(html).toContain('Volver a la receta');
    expect(tagsWhere(html, 'button', { 'data-requires-js': '' }).length).toBeGreaterThan(0);
    expect(finishSections).toHaveLength(1);
  });

  it('renders one primary entry button that links to the cooking route', async () => {
    // Arrange
    const slug = 'pollo-con-mole';

    // Act
    const html = await renderComponent(CookingEntry, { props: { slug } });
    const primaryLinks = tagsWhere(html, 'a', { class: 'button button--primary' });

    // Assert
    expect(primaryLinks).toHaveLength(1);
    expect(primaryLinks[0]?.['href']).toBe('/recipe-cards/recetas/pollo-con-mole/cocinar/');
    expect(html).toContain('Empezar a cocinar');
  });
});
