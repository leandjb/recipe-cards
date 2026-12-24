import type { ContentRule } from './rule.ts';

export const provenanceRule: ContentRule = (recipe, { slug, snapshot }) => [
  ...(recipe.source.url === snapshot.url
    ? []
    : [{ slug, path: 'source.url', message: `Must equal the snapshot URL ${snapshot.url}` }]),
  ...(recipe.photo.source === snapshot.imageUrl
    ? []
    : [
        {
          slug,
          path: 'photo.source',
          message: `Must equal the snapshot image URL ${snapshot.imageUrl}`,
        },
      ]),
];
