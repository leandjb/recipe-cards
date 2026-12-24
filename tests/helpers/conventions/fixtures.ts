import { readFileSync } from 'node:fs';

// Reads a convention fixture from tests/fixtures/conventions/<path>.
export const readConventionFixture = (path: string): string =>
  readFileSync(new URL(`../../fixtures/conventions/${path}`, import.meta.url), 'utf8');
