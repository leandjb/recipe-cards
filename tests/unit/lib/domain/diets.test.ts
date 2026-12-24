import { describe, it, expect } from 'vitest';
import { diets, isDietId } from '../../../../src/lib/domain/diets';

describe('diet catalog', () => {
  it('lists the six diets with their MedlinePlus category slugs', () => {
    // Arrange
    const expected = [
      ['vegetarian', 'vegetariana'],
      ['gluten-free', 'sin-gluten'],
      ['dairy-free', 'sin-lacteos'],
      ['low-fat', 'bajo-en-grasa'],
      ['low-sodium', 'bajo-en-sodio'],
      ['low-carb', null],
    ];

    // Act
    const pairs = diets.map((diet) => [diet.id, diet.slug]);

    // Assert
    expect(pairs).toEqual(expected);
    expect(Object.isFrozen(diets)).toBe(true);
  });

  it('gives low-carb no category slug because it is derived', () => {
    // Arrange
    const lowCarb = diets.find((diet) => diet.id === 'low-carb');

    // Act
    const slug = lowCarb?.slug;

    // Assert
    expect(slug).toBeNull();
  });

  it('recognizes only the catalog ids', () => {
    // Arrange
    const candidates: unknown[] = ['low-carb', 'keto', null];

    // Act
    const valid = candidates.filter((candidate) => isDietId(candidate));

    // Assert
    expect(valid).toEqual(['low-carb']);
  });
});
