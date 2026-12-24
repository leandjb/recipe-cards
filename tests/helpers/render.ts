import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

export interface RenderOptions {
  readonly props?: Record<string, unknown>;
  readonly slots?: Record<string, string>;
}

// Renders an Astro component to HTML with the Container API.
export const renderComponent = async (
  component: AstroComponentFactory,
  options: RenderOptions = {},
): Promise<string> => {
  const container = await AstroContainer.create();
  return container.renderToString(component, {
    props: options.props ?? {},
    slots: options.slots ?? {},
  });
};
