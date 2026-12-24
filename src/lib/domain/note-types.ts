// Note types in display order, each with the name of its icon in src/assets/icons/.
export const noteTypes = Object.freeze([
  { id: 'important', icon: 'alert' },
  { id: 'grandma-secret', icon: 'spoon-heart' },
  { id: 'substitution', icon: 'swap' },
  { id: 'food-safety', icon: 'hand-wash' },
  { id: 'storage', icon: 'jar' },
] as const);

export type NoteType = (typeof noteTypes)[number];
export type NoteTypeId = NoteType['id'];

export const isNoteTypeId = (value: unknown): value is NoteTypeId =>
  noteTypes.some((noteType) => noteType.id === value);
