import { describe, it, expect } from 'vitest';
import { renderTokensReference } from '../../../../src/lib/design/reference';

describe('renderTokensReference', () => {
  it('lists every token as a custom property and value, one table per group', () => {
    // Arrange
    const tree = { color: { page: '#FAF6EF', onAccent: '#FFFFFF' }, space: { m: '1rem' } };

    // Act
    const markdown = renderTokensReference(tree, {});

    // Assert
    expect(markdown).toContain(
      [
        '## color',
        '',
        '| Token | Value |',
        '| --- | --- |',
        '| `--color-page` | `#FAF6EF` |',
        '| `--color-on-accent` | `#FFFFFF` |',
      ].join('\n'),
    );
    expect(markdown).toContain(
      '## space\n\n| Token | Value |\n| --- | --- |\n| `--space-m` | `1rem` |',
    );
  });

  it('lists the media conditions by name', () => {
    // Arrange
    const media = { compactHeight: '(orientation: landscape) and (max-height: 500px)' };

    // Act
    const markdown = renderTokensReference({}, media);

    // Assert
    expect(markdown).toContain(
      '| `compactHeight` | `(orientation: landscape) and (max-height: 500px)` |',
    );
  });

  it('appends one table per theme with every color of that theme', () => {
    // Arrange
    const themes = {
      'solarized-light': { color: { page: '#FDF6E3', text: '#073642' } },
    };

    // Act
    const markdown = renderTokensReference({}, {}, themes);

    // Assert
    expect(markdown).toContain(
      [
        '## theme: solarized-light',
        '',
        '| Token | Value |',
        '| --- | --- |',
        '| `--color-page` | `#FDF6E3` |',
        '| `--color-text` | `#073642` |',
      ].join('\n'),
    );
  });

  it('starts with a generated-file notice and ends with one newline', () => {
    // Arrange
    const tree = { radius: { control: '0.25rem' } };

    // Act
    const markdown = renderTokensReference(tree, {});

    // Assert
    expect(markdown.startsWith('# Design tokens\n\n')).toBe(true);
    expect(markdown).toContain('pnpm design:reference');
    expect(markdown.endsWith('|\n')).toBe(true);
  });
});
