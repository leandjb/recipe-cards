import { describe, it, expect } from 'vitest';
import { provenanceRule } from '../../../../../src/lib/recipe/rules/provenance';
import { parseRecipe } from '../../../../helpers/builders/recipe';
import { buildSnapshot } from '../../../../helpers/builders/snapshot';

describe('provenance rule', () => {
  it('accepts a recipe whose source and photo match its snapshot', () => {
    // Arrange
    const context = { slug: 'pollo-con-mole', snapshot: buildSnapshot() };

    // Act
    const issues = provenanceRule(parseRecipe(), context);

    // Assert
    expect(issues).toEqual([]);
  });

  it('rejects a photo from another page', () => {
    // Arrange
    const snapshot = buildSnapshot({
      imageUrl: 'https://medlineplus.gov/images/recipe_other_fb.jpg',
    });

    // Act
    const issues = provenanceRule(parseRecipe(), { slug: 'pollo-con-mole', snapshot });

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['photo.source']);
  });

  it('rejects a source URL that differs from the snapshot', () => {
    // Arrange
    const snapshot = buildSnapshot({ url: 'https://medlineplus.gov/spanish/recetas/otra-receta/' });

    // Act
    const issues = provenanceRule(parseRecipe(), { slug: 'pollo-con-mole', snapshot });

    // Assert
    expect(issues.map((issue) => issue.path)).toEqual(['source.url']);
  });
});
