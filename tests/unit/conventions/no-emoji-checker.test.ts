import { describe, it, expect } from 'vitest';
import { checkNoEmoji } from '../../helpers/conventions/no-emoji';
import { readConventionFixture } from '../../helpers/conventions/fixtures';

describe('checkNoEmoji', () => {
  it('flags an emoji pictograph in copy with file and line', () => {
    // Arrange
    const content = readConventionFixture('no-emoji/emoji.ts.fixture');

    // Act
    const violations = checkNoEmoji('src/lib/copy/es-co.ts', content);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ file: 'src/lib/copy/es-co.ts', line: 2 });
  });

  it('accepts plain text with fractions and punctuation', () => {
    // Arrange
    const content = readConventionFixture('no-emoji/plain.ts.fixture');

    // Act
    const violations = checkNoEmoji('src/lib/copy/es-co.ts', content);

    // Assert
    expect(violations).toEqual([]);
  });

  it('checks only files under src', () => {
    // Arrange
    const content = readConventionFixture('no-emoji/emoji.ts.fixture');

    // Act
    const violations = checkNoEmoji('docs/notes.ts', content);

    // Assert
    expect(violations).toEqual([]);
  });
});
