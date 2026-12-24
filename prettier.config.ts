import type { Config } from 'prettier';

const config: Config = {
  plugins: ['prettier-plugin-astro'],
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
};

export default config;
