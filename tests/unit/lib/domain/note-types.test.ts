import { describe, it, expect } from 'vitest';
import { isNoteTypeId, noteTypes } from '../../../../src/lib/domain/note-types';

describe('note type catalog', () => {
  it('lists the five note types in order', () => {
    // Arrange
    const expected = ['important', 'grandma-secret', 'substitution', 'food-safety', 'storage'];

    // Act
    const ids = noteTypes.map((noteType) => noteType.id);

    // Assert
    expect(ids).toEqual(expected);
    expect(Object.isFrozen(noteTypes)).toBe(true);
  });

  it('gives every note type its icon name', () => {
    // Arrange
    const expected = {
      important: 'alert',
      'grandma-secret': 'spoon-heart',
      substitution: 'swap',
      'food-safety': 'hand-wash',
      storage: 'jar',
    };

    // Act
    const icons = Object.fromEntries(noteTypes.map(({ id, icon }) => [id, icon]));

    // Assert
    expect(icons).toEqual(expected);
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['storage', 'warning', 3];

    // Act
    const valid = candidates.filter((candidate) => isNoteTypeId(candidate));

    // Assert
    expect(valid).toEqual(['storage']);
  });
});
