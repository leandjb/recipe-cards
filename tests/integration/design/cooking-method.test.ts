import { describe, it, expect } from 'vitest';
import CookingMethod from '../../../src/components/ui/CookingMethod.astro';
import { copy } from '../../../src/lib/copy/es-co';
import { cookingMethods } from '../../../src/lib/domain/cooking-methods';
import { tagsOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

const render = (method: string): Promise<string> =>
  renderComponent(CookingMethod, { props: { method } });

describe('CookingMethod', () => {
  it.each(cookingMethods.map((method) => method.id))(
    'renders a decorative icon and the label of %s',
    async (method) => {
      // Arrange
      const label = copy.cookingMethods[method];

      // Act
      const html = await render(method);

      // Assert
      const icons = tagsOf(html, 'svg');
      expect(icons).toHaveLength(1);
      expect(icons[0]?.['aria-hidden']).toBe('true');
      expect(html).toContain(`>${label}<`);
    },
  );

  it('fails at build time for an unknown method, naming it', async () => {
    // Arrange
    const method = 'smoked';

    // Act
    const rendering = render(method);

    // Assert
    await expect(rendering).rejects.toThrow('smoked');
  });
});
