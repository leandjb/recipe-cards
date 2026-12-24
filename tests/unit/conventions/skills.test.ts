import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkSkillDirectory } from '../../helpers/conventions/skills';

const skillsRoot = fileURLToPath(new URL('../../../.agents/skills/', import.meta.url));

describe('project skills', () => {
  it('conform to the Agent Skills specification', () => {
    // Arrange
    const skillDirs = readdirSync(skillsRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => join(skillsRoot, entry.name));

    // Act
    const violations = skillDirs.flatMap((dir) => checkSkillDirectory(dir));

    // Assert
    expect(skillDirs.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
