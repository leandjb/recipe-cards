import { describe, it, expect } from 'vitest';
import { checkPinnedVersions } from '../../helpers/conventions/pinned-versions';

describe('checkPinnedVersions', () => {
  it('accepts exact versions in every dependency section', () => {
    // Arrange
    const text = JSON.stringify({
      dependencies: { astro: '7.5.3' },
      devDependencies: { vitest: '5.1.2' },
    });

    // Act
    const violations = checkPinnedVersions(text);

    // Assert
    expect(violations).toEqual([]);
  });

  it('rejects each range operator and the latest tag', () => {
    // Arrange
    const ranges = ['^7.5.3', '~7.5.3', '>=7.5.3', '>7.5.3', '*', 'latest'];

    // Act
    const violations = ranges.flatMap((range) =>
      checkPinnedVersions(JSON.stringify({ dependencies: { pkg: range } })),
    );

    // Assert
    expect(violations).toHaveLength(ranges.length);
  });

  it('flags a range in devDependencies and names the dependency', () => {
    // Arrange
    const text = JSON.stringify({ devDependencies: { typescript: '^5.9.3' } });

    // Act
    const violations = checkPinnedVersions(text);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('typescript');
  });

  it('ignores the engines field because it is a runtime requirement, not a pin', () => {
    // Arrange
    const text = JSON.stringify({
      engines: { node: '>=24' },
      dependencies: { astro: '7.5.3' },
    });

    // Act
    const violations = checkPinnedVersions(text);

    // Assert
    expect(violations).toEqual([]);
  });
});
