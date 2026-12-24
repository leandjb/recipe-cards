import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkSkillDirectory } from '../../helpers/conventions/skills';

const fixtureDir = (name: string): string =>
  fileURLToPath(new URL(`../../fixtures/conventions/skills/${name}`, import.meta.url));

describe('checkSkillDirectory', () => {
  it('reports no violation for a valid skill', () => {
    // Arrange
    const dir = fixtureDir('valid');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toEqual([]);
  });

  it('flags an uppercase name', () => {
    // Arrange
    const dir = fixtureDir('Uppercase-Name');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('name');
  });

  it('flags consecutive hyphens in the name', () => {
    // Arrange
    const dir = fixtureDir('consecutive--hyphens');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('name');
  });

  it('flags a leading hyphen in the name', () => {
    // Arrange
    const dir = fixtureDir('-leading-hyphen');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('name');
  });

  it('flags a name that differs from the directory name', () => {
    // Arrange
    const dir = fixtureDir('adapt-recipe');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('adapt-recipe');
  });

  it('flags a description longer than 1024 characters with its length', () => {
    // Arrange
    const dir = fixtureDir('long-description');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('1025');
  });

  it('flags a compatibility note longer than 500 characters', () => {
    // Arrange
    const dir = fixtureDir('long-compatibility');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('compatibility');
  });

  it('flags a body longer than 500 lines', () => {
    // Arrange
    const dir = fixtureDir('long-body');

    // Act
    const violations = checkSkillDirectory(dir);

    // Assert
    expect(violations).toHaveLength(1);
    expect(violations[0]?.message).toContain('501');
  });
});
