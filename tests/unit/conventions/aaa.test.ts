import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkAaa } from '../../helpers/conventions/aaa';

const fixturePath = (name: string): string =>
  fileURLToPath(new URL(`../../fixtures/conventions/aaa/${name}`, import.meta.url));

describe('checkAaa', () => {
  it('reports no violation for a well-structured test', () => {
    // Arrange
    const path = fixturePath('valid.ts');
    const text = readFileSync(path, 'utf8');

    // Act
    const violations = checkAaa(path, text);

    // Assert
    expect(violations).toEqual([]);
  });

  it('reports a missing Arrange marker with file, line and test name', () => {
    // Arrange
    const path = fixturePath('missing-arrange.ts');
    const text = readFileSync(path, 'utf8');

    // Act
    const violations = checkAaa(path, text);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({
      file: path,
      line: 3,
      test: 'adds two numbers',
    });
    expect(violations[0]?.message).toContain('Arrange');
  });

  it('reports an Assert marker placed before Act', () => {
    // Arrange
    const path = fixturePath('assert-before-act.ts');
    const text = readFileSync(path, 'utf8');

    // Act
    const violations = checkAaa(path, text);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({
      file: path,
      line: 3,
      test: 'adds two numbers',
    });
    expect(violations[0]?.message).toContain('Assert');
  });

  it('accepts the combined Act & Assert marker', () => {
    // Arrange
    const path = fixturePath('act-and-assert.ts');
    const text = readFileSync(path, 'utf8');

    // Act
    const violations = checkAaa(path, text);

    // Assert
    expect(violations).toEqual([]);
  });
});
