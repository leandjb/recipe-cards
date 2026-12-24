import { describe, it, expect } from 'vitest';
import Note from '../../../src/components/ui/Note.astro';
import { copy } from '../../../src/lib/copy/es-co';
import { noteTypes } from '../../../src/lib/domain/note-types';
import { tagsOf } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

const CONTENT = 'Guarde las sobras en la nevera.';

const render = (type: string): Promise<string> =>
  renderComponent(Note, { props: { type }, slots: { default: CONTENT } });

describe('Note', () => {
  it.each(noteTypes.map((noteType) => [noteType.id, noteType.icon] as const))(
    'renders the %s note with its role, label, icon and content',
    async (type, icon) => {
      // Arrange
      const label = copy.noteTypes[type];

      // Act
      const html = await render(type);

      // Assert
      const notes = tagsOf(html, 'div').filter((attributes) => attributes['role'] === 'note');
      expect(notes).toHaveLength(1);
      expect(html).toContain(`>${label}<`);
      expect(html).toContain(CONTENT);
      const svg = tagsOf(html, 'svg')[0];
      expect(svg?.['aria-hidden']).toBe('true');
      expect(html).toContain(await renderIconPath(icon));
    },
  );

  it('uses the background and border tokens of its type', async () => {
    // Arrange
    const type = 'grandma-secret';

    // Act
    const note = tagsOf(await render(type), 'div').find((tag) => tag['role'] === 'note');

    // Assert
    expect(note?.['style']).toContain('var(--color-note-grandma-secret-background)');
    expect(note?.['style']).toContain('var(--color-note-grandma-secret-border)');
  });

  it('fails at build time for an unknown type, naming it', async () => {
    // Arrange
    const type = 'warning';

    // Act
    const rendering = render(type);

    // Assert
    await expect(rendering).rejects.toThrow('warning');
  });
});

// First drawing command of an icon file, enough to tell icons apart.
const renderIconPath = async (icon: string): Promise<string> => {
  const { readFile } = await import('node:fs/promises');
  const svg = await readFile(
    new URL(`../../../src/assets/icons/${icon}.svg`, import.meta.url),
    'utf8',
  );
  return /<(?:path|circle|rect|ellipse)\b[^>]*>/.exec(svg)?.[0].replace(/\/>$/, '') ?? '';
};
