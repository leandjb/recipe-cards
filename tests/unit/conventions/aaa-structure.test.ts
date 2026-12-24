import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkAaa } from '../../helpers/conventions/aaa';

const unitRoot = fileURLToPath(new URL('../', import.meta.url));

describe('AAA structure of unit tests', () => {
  it('every unit test case under tests/unit/ follows Arrange-Act-Assert', () => {
    // Arrange
    const files = readdirSync(unitRoot, { recursive: true })
      .map(String)
      .filter((name) => name.endsWith('.ts'))
      .map((name) => join(unitRoot, name));

    // Act
    const violations = files.flatMap((file) => checkAaa(file, readFileSync(file, 'utf8')));

    // Assert
    expect(files.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
