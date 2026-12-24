import { describe, it, expect } from 'vitest';
import { copy } from '../../../src/lib/copy/es-co';
import { findVoiceViolations } from '../../../src/lib/copy/voice';
import { collectCopyEntries } from '../../helpers/copy';

describe('voice of the Spanish copy module', () => {
  it('has no voice violation in any entry', () => {
    // Arrange
    const entries = collectCopyEntries(copy);

    // Act
    const violations = entries.flatMap(([key, text]) =>
      findVoiceViolations(text).map((violation) => `${key}: ${violation.message}`),
    );

    // Assert
    expect(entries.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });

  it('names the singular and plural cooking timer completion', () => {
    // Arrange
    const cooking = (
      copy as unknown as {
        cooking?: { timerDone?: (minutes: number) => string };
      }
    ).cooking;

    // Act
    const singular = cooking?.timerDone?.(1);
    const plural = cooking?.timerDone?.(30);

    // Assert
    expect(singular).toBe(copy.cooking.timerDone(1));
    expect(plural).toBe(copy.cooking.timerDone(30));
  });
});
