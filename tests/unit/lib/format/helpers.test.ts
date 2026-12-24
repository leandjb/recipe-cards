import { describe, expect, it } from 'vitest';
import { formatDuration } from '../../../../src/lib/format/duration';
import { buildIssueUrl } from '../../../../src/lib/format/issue-url';
import { checklistKey } from '../../../../src/lib/storage/keys';
import { copy } from '../../../../src/lib/copy/es-co';

describe('Duration formatting', () => {
  it('formats minute and hour durations', () => {
    // Arrange
    const cases = [
      [1, '1 minuto'],
      [45, '45 minutos'],
      [60, '1 hora'],
      [65, '1 hora y 5 minutos'],
      [150, '2 horas y 30 minutos'],
    ] as const;

    // Act
    const results = cases.map(([minutes]) => formatDuration(minutes, copy.format.duration));

    // Assert
    expect(results).toEqual(cases.map(([, text]) => text));
  });
});

describe('GitHub issue URLs', () => {
  it('builds an encoded issue title and body with the page URL', () => {
    // Arrange
    const input = {
      repository: 'leandjb/recipe-cards',
      title: 'Pollo con mole',
      pageUrl: 'https://leandjb.github.io/recipe-cards/recetas/pollo-con-mole/',
      words: copy.format.issue,
    };

    // Act
    const url = buildIssueUrl(input);
    const parsed = new URL(url);

    // Assert
    expect(parsed.origin + parsed.pathname).toBe(
      'https://github.com/leandjb/recipe-cards/issues/new',
    );
    expect(parsed.searchParams.get('title')).toBe('Error en la receta: Pollo con mole');
    expect(parsed.searchParams.get('body')).toContain(input.pageUrl);
  });
});

describe('Checklist storage', () => {
  it('builds a namespaced checklist key', () => {
    // Arrange
    const slug = 'pollo-con-mole';

    // Act
    const result = checklistKey(slug);

    // Assert
    expect(result).toBe('casa-icaco:checks:pollo-con-mole');
  });
});
