import { defineConfig } from 'astro/config';

// Test builds set ASTRO_CACHE_DIR so that they never write the cache of the production build.
const cacheDir = process.env['ASTRO_CACHE_DIR'];

export default defineConfig({
  site: 'https://leandjb.github.io',
  base: '/recipe-cards',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  ...(cacheDir === undefined ? {} : { cacheDir }),
});
