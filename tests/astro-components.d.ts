// Types `.astro` imports in TypeScript test files, which the Astro language plugin does not cover.
declare module '*.astro' {
  import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

  const Component: AstroComponentFactory;
  export default Component;
}
