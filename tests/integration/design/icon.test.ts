import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, it, expect } from 'vitest';
import Icon from '../../../src/components/ui/Icon.astro';
import { tagsOf } from '../../helpers/html';

const render = async (props: Record<string, unknown>): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(Icon, { props });
};

describe('Icon', () => {
  it('hides a decorative icon from assistive technology', async () => {
    // Arrange
    const props = { name: 'clock' };

    // Act
    const svg = tagsOf(await render(props), 'svg');

    // Assert
    expect(svg).toHaveLength(1);
    expect(svg[0]?.['aria-hidden']).toBe('true');
    expect(svg[0]?.['role']).toBeUndefined();
  });

  it('exposes the label of a labeled icon as its accessible name', async () => {
    // Arrange
    const props = { name: 'flag', label: 'Reportar' };

    // Act
    const svg = tagsOf(await render(props), 'svg');

    // Assert
    expect(svg[0]?.['role']).toBe('img');
    expect(svg[0]?.['aria-label']).toBe('Reportar');
    expect(svg[0]?.['aria-hidden']).toBeUndefined();
  });

  it('inlines the drawing so it inherits the text color', async () => {
    // Arrange
    const props = { name: 'check', class: 'chip__check' };

    // Act
    const html = await render(props);

    // Assert
    expect(html).toContain('stroke="currentColor"');
    expect(html).toContain('<path d="M4 12.5l5 5L20 6.5"');
    expect(tagsOf(html, 'svg')[0]?.['class']).toContain('chip__check');
  });

  it('fails for an unknown icon name', async () => {
    // Arrange
    const props = { name: 'unicorn' };

    // Act
    const rendering = render(props);

    // Assert
    await expect(rendering).rejects.toThrow('unicorn');
  });
});
