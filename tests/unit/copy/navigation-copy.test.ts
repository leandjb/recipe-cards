import { describe, it, expect } from 'vitest';
import { copy } from '../../../src/lib/copy/es-co';
import { findVoiceViolations } from '../../../src/lib/copy/voice';

describe('navigation copy', () => {
  it('labels the navigation landmark and the recipes link in Spanish', () => {
    // Arrange
    const { label, recipes } = copy.nav;

    // Act
    const violations = [label, recipes].flatMap((text) => findVoiceViolations(text));

    // Assert
    expect(label).toBe('Principal');
    expect(recipes).toBe('Recetas');
    expect(violations).toEqual([]);
  });
});
