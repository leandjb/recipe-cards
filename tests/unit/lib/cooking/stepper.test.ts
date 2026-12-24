import { describe, expect, it } from 'vitest';
import {
  createStepper,
  parseStepFragment,
  toStepFragment,
} from '../../../../src/lib/cooking/stepper';

describe('cooking stepper', () => {
  it('clamps navigation and reports the bounds without mutating state', () => {
    // Arrange
    const stepper = createStepper(7);

    // Act
    const previous = stepper.previous();
    const last = stepper.go(99);
    const beyondLast = last.next();
    const first = beyondLast.go(0);

    // Assert
    expect(stepper.index).toBe(0);
    expect(stepper.isFirst).toBe(true);
    expect(previous.index).toBe(0);
    expect(last.index).toBe(6);
    expect(last.isLast).toBe(true);
    expect(beyondLast.index).toBe(6);
    expect(first.index).toBe(0);
  });

  it('moves forward and back by one step', () => {
    // Arrange
    const stepper = createStepper(7);

    // Act
    const second = stepper.next();
    const back = second.previous();

    // Assert
    expect(second.index).toBe(1);
    expect(back.index).toBe(0);
  });

  it('parses valid fragments and falls back for invalid or missing fragments', () => {
    // Arrange
    const valid = '#paso-4';
    const outOfRange = '#paso-99';
    const missing = '';

    // Act
    const validIndex = parseStepFragment(valid, 7);
    const outOfRangeIndex = parseStepFragment(outOfRange, 7);
    const missingIndex = parseStepFragment(missing, 7);

    // Assert
    expect(validIndex).toBe(3);
    expect(outOfRangeIndex).toBe(0);
    expect(missingIndex).toBe(0);
  });

  it('formats a step fragment', () => {
    // Arrange
    const index = 3;

    // Act
    const fragment = toStepFragment(index);

    // Assert
    expect(fragment).toBe('#paso-4');
  });
});
