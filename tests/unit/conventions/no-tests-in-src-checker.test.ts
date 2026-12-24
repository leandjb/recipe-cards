import { describe, it, expect } from 'vitest';
import { checkNoTestsInSrc } from '../../helpers/conventions/no-tests-in-src';

describe('checkNoTestsInSrc', () => {
  it('reports no violation when test files live outside src', () => {
    // Arrange
    const files = [
      'tests/unit/conventions/aaa.test.ts',
      'src/lib/site/paths.ts',
      'src/pages/index.astro',
    ];

    // Act
    const violations = checkNoTestsInSrc(files);

    // Assert
    expect(violations).toEqual([]);
  });

  it('flags a *.test.ts file under src', () => {
    // Arrange
    const files = ['src/lib/site/paths.test.ts'];

    // Act
    const violations = checkNoTestsInSrc(files);

    // Assert
    expect(violations.map((violation) => violation.file)).toEqual(['src/lib/site/paths.test.ts']);
  });

  it('flags a *.spec.ts file under src', () => {
    // Arrange
    const files = ['src/components/Card.spec.ts'];

    // Act
    const violations = checkNoTestsInSrc(files);

    // Assert
    expect(violations.map((violation) => violation.file)).toEqual(['src/components/Card.spec.ts']);
  });

  it('flags every offending file and ignores the others', () => {
    // Arrange
    const files = ['src/a.test.ts', 'src/nested/b.spec.ts', 'src/ok.ts', 'tests/unit/c.test.ts'];

    // Act
    const violations = checkNoTestsInSrc(files);

    // Assert
    expect(violations.map((violation) => violation.file)).toEqual([
      'src/a.test.ts',
      'src/nested/b.spec.ts',
    ]);
  });
});
