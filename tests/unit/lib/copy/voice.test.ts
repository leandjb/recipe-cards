import { describe, it, expect } from 'vitest';
import { findVoiceViolations, type VoiceRule } from '../../../../src/lib/copy/voice';
import * as samples from '../../../fixtures/voice/samples';

const matchesOf = (text: string, rule: VoiceRule): string[] =>
  findVoiceViolations(text)
    .filter((violation) => violation.rule === rule)
    .map((violation) => violation.match.toLowerCase());

describe('findVoiceViolations: formal address', () => {
  it('reports each informal second-person marker', () => {
    // Arrange
    const text = samples.informal;

    // Act
    const matches = matchesOf(text, 'informal-address');

    // Assert
    expect(matches).toEqual(['tienes', 'puedes']);
  });

  it('matches informal markers regardless of case', () => {
    // Arrange
    const text = samples.informalUppercase;

    // Act
    const matches = matchesOf(text, 'informal-address');

    // Assert
    expect(matches).toEqual(['tienes']);
  });

  it('accepts formal text', () => {
    // Arrange
    const text = samples.formal;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toEqual([]);
  });
});

describe('findVoiceViolations: Colombian lexicon', () => {
  it('reports a non-Colombian term and suggests its replacement', () => {
    // Arrange
    const text = samples.nonColombianTerm;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toMatchObject([{ rule: 'lexicon', match: 'elote', suggestion: 'mazorca' }]);
  });

  for (const { text, term, suggestion } of samples.lexiconCases) {
    it(`flags "${term}" and suggests "${suggestion}"`, () => {
      // Arrange
      const sample = text;

      // Act
      const violations = findVoiceViolations(sample).filter(
        (violation) => violation.rule === 'lexicon',
      );

      // Assert
      expect(violations).toMatchObject([{ match: term, suggestion }]);
    });
  }

  for (const text of [samples.plantainGreen, samples.plantainRipe, samples.plantainHarton]) {
    it(`allows the plantain meaning in "${text}"`, () => {
      // Arrange
      const sample = text;

      // Act
      const violations = findVoiceViolations(sample);

      // Assert
      expect(violations).toEqual([]);
    });
  }

  it('flags the banana meaning of the plantain term', () => {
    // Arrange
    const text = samples.bananaMeaning;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toMatchObject([{ rule: 'lexicon', suggestion: 'banano' }]);
  });

  it('accepts the accented Colombian bean spelling', () => {
    // Arrange
    const text = samples.colombianBean;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toEqual([]);
  });

  it('accepts the Colombian guava paste meaning of the snack term', () => {
    // Arrange
    const text = samples.guavaPaste;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toEqual([]);
  });
});

describe('findVoiceViolations: tropes', () => {
  it('reports generic error phrases', () => {
    // Arrange
    const text = samples.tropes;

    // Act
    const matches = matchesOf(text, 'trope');

    // Assert
    expect(matches).toEqual(samples.tropeMatches);
  });

  it('reports hype phrases', () => {
    // Arrange
    const text = samples.hype;

    // Act
    const matches = matchesOf(text, 'trope');

    // Assert
    expect(matches).toHaveLength(2);
  });
});

describe('findVoiceViolations: sentence length', () => {
  it('reports a 26-word sentence with its word count', () => {
    // Arrange
    const text = samples.sentenceOf26Words;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toMatchObject([{ rule: 'sentence-length', wordCount: 26 }]);
  });

  it('accepts a 25-word sentence', () => {
    // Arrange
    const text = samples.sentenceOf25Words;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toEqual([]);
  });

  it('does not split sentences on a decimal point', () => {
    // Arrange
    const text = samples.decimalQuantity;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toEqual([]);
  });
});

describe('findVoiceViolations: clean text', () => {
  it('accepts a clean multi-sentence text', () => {
    // Arrange
    const text = samples.cleanText;

    // Act
    const violations = findVoiceViolations(text);

    // Assert
    expect(violations).toEqual([]);
  });

  it('describes every violation with a readable message', () => {
    // Arrange
    const text = `${samples.informal}. ${samples.nonColombianTerm}. ${samples.sentenceOf26Words}`;

    // Act
    const messages = findVoiceViolations(text).map((violation) => violation.message);

    // Assert
    expect(messages).toHaveLength(4);
    expect(messages.every((message) => message.length > 0)).toBe(true);
  });
});
