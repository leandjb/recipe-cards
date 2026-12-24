import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { describe, it, expect } from 'vitest';
import Checkbox from '../../../src/components/ui/Checkbox.astro';
import CheckboxChip from '../../../src/components/ui/CheckboxChip.astro';
import { tagsOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

const COMPONENTS: readonly (readonly [string, AstroComponentFactory])[] = [
  ['CheckboxChip', CheckboxChip],
  ['Checkbox', Checkbox],
];

const render = (
  component: AstroComponentFactory,
  props: Record<string, unknown>,
): Promise<string> => renderComponent(component, { props, slots: { default: 'Cena' } });

// Text of the label, without nested markup.
const labelText = (html: string): string =>
  (/<label\b[^>]*>([\s\S]*)<\/label>/.exec(html)?.[1] ?? '').replace(/<[^>]*>/g, '').trim();

describe.each(COMPONENTS)('%s', (_name, component) => {
  it('wraps a native checkbox inside its visible label', async () => {
    // Arrange
    const props = { name: 'comida', value: 'dinner' };

    // Act
    const html = await render(component, props);

    // Assert
    const inputs = tagsOf(html, 'input');
    expect(inputs).toHaveLength(1);
    expect(inputs[0]?.['type']).toBe('checkbox');
    expect(html).toMatch(/<label\b[^>]*>[\s\S]*<input\b[\s\S]*<\/label>/);
    expect(labelText(html)).toBe('Cena');
  });

  it('forwards the name and the value', async () => {
    // Arrange
    const props = { name: 'comida', value: 'dinner' };

    // Act
    const input = tagsOf(await render(component, props), 'input')[0];

    // Assert
    expect(input?.['name']).toBe('comida');
    expect(input?.['value']).toBe('dinner');
  });

  it('forwards the checked state', async () => {
    // Arrange
    const states = [{ checked: true }, { checked: false }];

    // Act
    const inputs = await Promise.all(
      states.map(async (props) => tagsOf(await render(component, props), 'input')[0]),
    );

    // Assert
    expect(inputs[0]).toHaveProperty('checked');
    expect(inputs[1]).not.toHaveProperty('checked');
  });

  it('shows a decorative check icon', async () => {
    // Arrange
    const props = { name: 'comida', value: 'dinner' };

    // Act
    const icons = tagsOf(await render(component, props), 'svg');

    // Assert
    expect(icons).toHaveLength(1);
    expect(icons[0]?.['aria-hidden']).toBe('true');
    expect(icons[0]?.['class']).toContain('check');
  });

  it('forwards extra input attributes such as data attributes', async () => {
    // Arrange
    const props = { 'data-ingredient-id': 'pollo' };

    // Act
    const input = tagsOf(await render(component, props), 'input')[0];

    // Assert
    expect(input?.['data-ingredient-id']).toBe('pollo');
  });
});
