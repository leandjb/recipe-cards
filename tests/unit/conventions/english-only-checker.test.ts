import { describe, it, expect } from 'vitest';
import { checkEnglishOnly } from '../../helpers/conventions/english-only';

// Accented Spanish words are written as unicode escapes so this file stays ASCII.
const ACCENTED_TITLE = 'Recetas f\u00e1ciles';
const ACCENTED_SOON = 'Pr\u00f3ximamente';

describe('checkEnglishOnly', () => {
  it('flags Spanish accented text in a TypeScript file with file and line', () => {
    // Arrange
    const content = ['const a = 1;', `const title = '${ACCENTED_TITLE}';`].join('\n');

    // Act
    const violations = checkEnglishOnly('src/components/Title.ts', content);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ file: 'src/components/Title.ts', line: 2 });
  });

  it('ignores accented text inside Markdown inline code', () => {
    // Arrange
    const content = `Use \`${ACCENTED_TITLE}\` as a label.`;

    // Act
    const violations = checkEnglishOnly('docs/notes.md', content);

    // Assert
    expect(violations).toEqual([]);
  });

  it('ignores accented text inside Markdown fenced code blocks', () => {
    // Arrange
    const content = ['Example:', '', '```text', 'L\u00e1ve el arroz', '```', ''].join('\n');

    // Act
    const violations = checkEnglishOnly('docs/notes.md', content);

    // Assert
    expect(violations).toEqual([]);
  });

  it('flags accented prose in Markdown outside code', () => {
    // Arrange
    const content = `${ACCENTED_TITLE} for everyone\n`;

    // Act
    const violations = checkEnglishOnly('docs/notes.md', content);

    // Assert
    expect(violations).toHaveLength(1);
  });

  it('ignores every exempt path', () => {
    // Arrange
    const exemptPaths = [
      'src/content/recetas/arroz.md',
      'src/lib/copy/es-co.ts',
      'data/recetas.yaml',
      'tests/fixtures/conventions/aaa/accent.ts',
      '.agents/skills/unslop-anything/detect.ts',
    ];
    const content = `${ACCENTED_SOON}\n`;

    // Act
    const violations = exemptPaths.flatMap((path) => checkEnglishOnly(path, content));

    // Assert
    expect(violations).toEqual([]);
  });

  it('still scans other skills that are not exempt', () => {
    // Arrange
    const content = `${ACCENTED_SOON}\n`;

    // Act
    const violations = checkEnglishOnly('.agents/skills/openspec-explore/SKILL.md', content);

    // Assert
    expect(violations).toHaveLength(1);
  });

  it('reports the file and line of each violation', () => {
    // Arrange
    const content = ['# Title', '', 'First line', `Second \u00e9 line`, ''].join('\n');

    // Act
    const violations = checkEnglishOnly('docs/notes.md', content);

    // Assert
    expect(violations).toEqual([{ file: 'docs/notes.md', line: 4, text: 'Second \u00e9 line' }]);
  });
});
