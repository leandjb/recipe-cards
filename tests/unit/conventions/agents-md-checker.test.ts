import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { checkAgentsMd, type AgentsMdContext } from '../../helpers/conventions/agents-md';

const fixturesRoot = fileURLToPath(
  new URL('../../fixtures/conventions/agents-md/', import.meta.url),
);

const loadFixture = (name: string): string => readFileSync(`${fixturesRoot}${name}.md`, 'utf8');

const context: AgentsMdContext = {
  root: `${fixturesRoot}project`,
  scripts: ['test', 'test:unit'],
  skills: ['valid-skill'],
};

const messagesOf = (name: string, override: Partial<AgentsMdContext> = {}): string =>
  checkAgentsMd(loadFixture(name), { ...context, ...override })
    .map((violation) => violation.message)
    .join('\n');

describe('checkAgentsMd', () => {
  it('reports no violation for a complete AGENTS.md', () => {
    // Arrange
    const text = loadFixture('valid');

    // Act
    const violations = checkAgentsMd(text, context);

    // Assert
    expect(violations).toEqual([]);
  });

  it('reports a missing mandatory section by name', () => {
    // Arrange
    const name = 'missing-section';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('Glossary');
  });

  it('reports mandatory sections that are out of order', () => {
    // Arrange
    const name = 'wrong-order';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('order');
  });

  it('reports a rule line without an RFC 2119 keyword and quotes it', () => {
    // Arrange
    const name = 'rule-without-keyword';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('Images are never AI-generated.');
  });

  it('reports a missing mandatory rule topic', () => {
    // Arrange
    const name = 'missing-rule-topic';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('YAGNI');
  });

  it('reports a glossary row with an empty definition and names the term', () => {
    // Arrange
    const name = 'incomplete-glossary';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('recipe');
  });

  it('reports a pnpm script that package.json does not define', () => {
    // Arrange
    const name = 'unknown-script';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('test:nothing');
  });

  it('reports an architecture path that does not exist', () => {
    // Arrange
    const name = 'missing-path';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('src/client/');
  });

  it('reports a skill directory that the skills index does not list', () => {
    // Arrange
    const name = 'unlisted-skill';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('valid-skill');
  });

  it('reports a skills index entry whose directory does not exist', () => {
    // Arrange
    const name = 'stale-skill';

    // Act
    const messages = messagesOf(name);

    // Assert
    expect(messages).toContain('ghost-skill');
  });
});
