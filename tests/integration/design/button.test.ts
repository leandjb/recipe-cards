import { describe, it, expect } from 'vitest';
import Button from '../../../src/components/ui/Button.astro';
import { tagsOf, textOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

const render = (props: Record<string, unknown>, label = 'Ver receta'): Promise<string> =>
  renderComponent(Button, { props, slots: { default: label } });

describe('Button', () => {
  it('renders a primary button with a destination as a link with its label', async () => {
    // Arrange
    const props = { variant: 'primary', href: '/recipe-cards/' };

    // Act
    const html = await render(props);

    // Assert
    const links = tagsOf(html, 'a');
    expect(links).toHaveLength(1);
    expect(links[0]?.['href']).toBe('/recipe-cards/');
    expect(links[0]?.['class']).toContain('button--primary');
    expect(textOf(html, 'a')).toBe('Ver receta');
    expect(tagsOf(html, 'button')).toEqual([]);
  });

  it('renders a secondary button without a destination as a native button', async () => {
    // Arrange
    const props = { variant: 'secondary' };

    // Act
    const html = await render(props, 'Quitar filtros');

    // Assert
    const buttons = tagsOf(html, 'button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]?.['type']).toBe('button');
    expect(buttons[0]?.['class']).toContain('button--secondary');
    expect(buttons[0]?.['class']).not.toContain('button--primary');
    expect(textOf(html, 'button')).toBe('Quitar filtros');
  });

  it('defaults to the secondary variant', async () => {
    // Arrange
    const props = {};

    // Act
    const html = await render(props);

    // Assert
    expect(tagsOf(html, 'button')[0]?.['class']).toContain('button--secondary');
  });

  it('disables a native button with the disabled attribute', async () => {
    // Arrange
    const props = { variant: 'primary', disabled: true };

    // Act
    const button = tagsOf(await render(props), 'button')[0];

    // Assert
    expect(button).toHaveProperty('disabled');
  });

  it('disables a link by removing its destination and marking it disabled', async () => {
    // Arrange
    const props = { variant: 'primary', href: '/recipe-cards/', disabled: true };

    // Act
    const link = tagsOf(await render(props), 'a')[0];

    // Assert
    expect(link?.['aria-disabled']).toBe('true');
    expect(link).not.toHaveProperty('href');
  });

  it('shows a decorative icon next to the label', async () => {
    // Arrange
    const props = { variant: 'secondary', icon: 'chevron-left' };

    // Act
    const html = await render(props, 'Anterior');

    // Assert
    expect(tagsOf(html, 'svg')[0]?.['aria-hidden']).toBe('true');
    expect(textOf(html, 'button')).toBe('Anterior');
  });

  it('forwards extra attributes such as id and data attributes', async () => {
    // Arrange
    const props = { id: 'clear-filters', 'data-action': 'clear' };

    // Act
    const button = tagsOf(await render(props), 'button')[0];

    // Assert
    expect(button?.['id']).toBe('clear-filters');
    expect(button?.['data-action']).toBe('clear');
  });

  it('fails without a visible label', async () => {
    // Arrange
    const props = { variant: 'primary' };

    // Act
    const rendering = render(props, '   ');

    // Assert
    await expect(rendering).rejects.toThrow('label');
  });
});
