import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkAgentsMd } from '../../helpers/conventions/agents-md';

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

describe('AGENTS.md integrity', () => {
  it('matches the sections, commands, paths, glossary and skills index of the repository', () => {
    // Arrange
    const text = readFileSync(join(repoRoot, 'AGENTS.md'), 'utf8');
    const manifest = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>;
    };
    const scripts = Object.keys(manifest.scripts ?? {});
    const skills = readdirSync(join(repoRoot, '.agents/skills'), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    // Act
    const violations = checkAgentsMd(text, { root: repoRoot, scripts, skills });

    // Assert
    expect(skills.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
