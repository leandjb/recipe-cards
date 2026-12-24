import { describe, expect, it } from 'vitest';
import {
  formatRemaining,
  isFinished,
  pauseTimer,
  remainingMs,
  resumeTimer,
  startTimer,
} from '../../../../src/lib/cooking/timer';

describe('cooking timer', () => {
  it('reports remaining time after ten seconds', () => {
    // Arrange
    const timer = startTimer(60_000, 0);

    // Act
    const remaining = remainingMs(timer, 10_000);

    // Assert
    expect(remaining).toBe(50_000);
  });

  it('keeps remaining time while paused and after resuming', () => {
    // Arrange
    const timer = startTimer(60_000, 0);
    const paused = pauseTimer(timer, 10_000);

    // Act
    const resumed = resumeTimer(paused, 40_000);
    const remaining = remainingMs(resumed, 40_000);

    // Assert
    expect(remaining).toBe(50_000);
  });

  it('is finished at and after the duration and never negative', () => {
    // Arrange
    const timer = startTimer(60_000, 0);

    // Act
    const atDuration = isFinished(timer, 60_000);
    const afterDuration = remainingMs(timer, 90_000);

    // Assert
    expect(atDuration).toBe(true);
    expect(afterDuration).toBe(0);
  });

  it('formats seconds and hours', () => {
    // Arrange
    const seconds = 50_000;
    const minutes = 30 * 60_000;
    const hour = 65 * 60_000;

    // Act
    const short = formatRemaining(seconds);
    const medium = formatRemaining(minutes);
    const long = formatRemaining(hour);

    // Assert
    expect(short).toBe('00:50');
    expect(medium).toBe('30:00');
    expect(long).toBe('1:05:00');
  });
});
