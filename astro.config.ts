import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://leandjb.github.io',
  base: '/recipe-cards',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
});
