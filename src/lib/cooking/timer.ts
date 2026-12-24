export interface CookingTimer {
  readonly durationMs: number;
  readonly startedAt: number;
  readonly pausedAt: number | undefined;
  readonly accumulatedPauseMs: number;
}

export const startTimer = (durationMs: number, now: number): CookingTimer => ({
  durationMs,
  startedAt: now,
  pausedAt: undefined,
  accumulatedPauseMs: 0,
});

export const pauseTimer = (timer: CookingTimer, now: number): CookingTimer => ({
  ...timer,
  pausedAt: now,
});

export const resumeTimer = (timer: CookingTimer, now: number): CookingTimer => {
  if (timer.pausedAt === undefined) {
    return timer;
  }

  return {
    ...timer,
    pausedAt: undefined,
    accumulatedPauseMs: timer.accumulatedPauseMs + Math.max(now - timer.pausedAt, 0),
  };
};

export const remainingMs = (timer: CookingTimer, now: number): number => {
  const effectiveNow = timer.pausedAt ?? now;
  const elapsedMs = Math.max(effectiveNow - timer.startedAt - timer.accumulatedPauseMs, 0);

  return Math.max(timer.durationMs - elapsedMs, 0);
};

export const isFinished = (timer: CookingTimer, now: number): boolean =>
  remainingMs(timer, now) === 0;

export const formatRemaining = (milliseconds: number): string => {
  const totalSeconds = Math.max(Math.floor(milliseconds / 1000), 0);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');
  const paddedMinutes = String(minutes).padStart(2, '0');

  return hours > 0
    ? `${String(hours)}:${paddedMinutes}:${paddedSeconds}`
    : `${paddedMinutes}:${paddedSeconds}`;
};
