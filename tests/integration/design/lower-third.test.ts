import { describe, it, expect } from 'vitest';
import LowerThird from '../../../src/components/ui/LowerThird.astro';
import { tagsOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

const LABEL = 'Paso 3 de 7';
const ACTION = '<button type="button">Siguiente</button>';

// Inner HTML of the first element with the given class.
const contentOf = (html: string, className: string): string | undefined =>
  new RegExp(`<div class="[^"]*\\b${className}\\b[^"]*"[^>]*>([\\s\\S]*?)</div>`).exec(html)?.[1];

describe('LowerThird', () => {
  it('renders the accent band', async () => {
    // Arrange
    const slots = { default: LABEL };

    // Act
    const html = await renderComponent(LowerThird, { slots });

    // Assert
    const bands = tagsOf(html, 'span').filter((tag) => tag['class']?.includes('lower-third__band'));
    expect(bands).toHaveLength(1);
    expect(bands[0]?.['aria-hidden']).toBe('true');
  });

  it('puts the label slot in the label area', async () => {
    // Arrange
    const slots = { default: LABEL };

    // Act
    const html = await renderComponent(LowerThird, { slots });

    // Assert
    expect(contentOf(html, 'lower-third__label')?.trim()).toBe(LABEL);
  });

  it('puts the actions slot in the actions area', async () => {
    // Arrange
    const slots = { default: LABEL, actions: ACTION };

    // Act
    const html = await renderComponent(LowerThird, { slots });

    // Assert
    expect(contentOf(html, 'lower-third__actions')?.trim()).toBe(ACTION);
  });

  it('omits the actions area when there is no action', async () => {
    // Arrange
    const slots = { default: LABEL };

    // Act
    const html = await renderComponent(LowerThird, { slots });

    // Assert
    expect(contentOf(html, 'lower-third__actions')).toBeUndefined();
  });
});
