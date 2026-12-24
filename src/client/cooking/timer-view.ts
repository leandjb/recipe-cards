import { copy } from '../../lib/copy/es-co.ts';
import {
  formatRemaining,
  isFinished,
  pauseTimer,
  remainingMs,
  resumeTimer,
  startTimer,
  type CookingTimer,
} from '../../lib/cooking/timer.ts';
import { createAlert, type AudioContextLike, type CookingAlert } from './alert.ts';

interface TimerViewOptions {
  readonly alert?: CookingAlert;
}

export const initTimerView = (
  root: Document | HTMLElement = document,
  options: TimerViewOptions = {},
): void => {
  const page =
    root instanceof HTMLElement && root.matches('[data-cooking-root]')
      ? root
      : root.querySelector<HTMLElement>('[data-cooking-root]');
  if (page === null) {
    return;
  }

  const timerDisplay = page.querySelector<HTMLElement>('[data-cooking-timer]');
  const pauseButton = page.querySelector<HTMLButtonElement>('[data-cooking-pause]');
  const cancelButton = page.querySelector<HTMLButtonElement>('[data-cooking-cancel]');
  const startControl = page.querySelector<HTMLButtonElement>('[data-cooking-timer-start-control]');
  const dialog = page.querySelector<HTMLDialogElement>('[data-cooking-timer-dialog]');
  const keepButton = page.querySelector<HTMLButtonElement>('[data-cooking-keeps-timer]');
  const replaceButton = page.querySelector<HTMLButtonElement>('[data-cooking-replaces-timer]');
  const alertRegion = page.querySelector<HTMLElement>('[data-cooking-alert]');
  const alertText = page.querySelector<HTMLElement>('[data-cooking-alert-text]');
  const acknowledge = page.querySelector<HTMLButtonElement>('[data-cooking-acknowledge]');
  const alert =
    options.alert ??
    createAlert({
      audioContextFactory:
        typeof AudioContext !== 'undefined'
          ? () => new AudioContext() as unknown as AudioContextLike
          : undefined,
      navigator,
    });

  let timer: CookingTimer | undefined;
  let interval: number | undefined;
  let pendingMinutes: number | undefined;

  const updateStartControl = (): void => {
    if (startControl === null) {
      return;
    }

    const currentStep = page.querySelector<HTMLElement>('section.step[aria-current="step"]');
    const minutes = Number(currentStep?.dataset['timerMinutes']);
    if (!Number.isInteger(minutes) || minutes < 1) {
      startControl.hidden = true;
      startControl.removeAttribute('data-timer-minutes');
      return;
    }

    startControl.dataset['timerMinutes'] = String(minutes);
    startControl.textContent = copy.cooking.timerStart(minutes);
    startControl.hidden = timer !== undefined;
  };

  const closeDialog = (): void => {
    if (dialog !== null) {
      dialog.open = false;
    }
  };

  const clearTimer = (): void => {
    timer = undefined;
    if (interval !== undefined) {
      window.clearInterval(interval);
      interval = undefined;
    }
    if (timerDisplay !== null) {
      timerDisplay.textContent = '';
    }
    if (pauseButton !== null) {
      pauseButton.hidden = true;
    }
    if (cancelButton !== null) {
      cancelButton.hidden = true;
    }
    updateStartControl();
  };

  const completeTimer = (): void => {
    if (timer === undefined) {
      return;
    }
    const minutes = Math.round(timer.durationMs / 60_000);
    timer = undefined;
    if (interval !== undefined) {
      window.clearInterval(interval);
      interval = undefined;
    }
    if (timerDisplay !== null) {
      timerDisplay.textContent = '';
    }
    if (pauseButton !== null) {
      pauseButton.hidden = true;
    }
    if (cancelButton !== null) {
      cancelButton.hidden = true;
    }
    updateStartControl();
    if (alertText !== null) {
      alertText.textContent = copy.cooking.timerDone(minutes);
    }
    if (alertRegion !== null) {
      alertRegion.hidden = false;
    }
    alert.play();
  };

  const renderTimer = (): void => {
    if (timer === undefined) {
      return;
    }
    if (startControl !== null) {
      startControl.hidden = true;
    }

    if (isFinished(timer, Date.now())) {
      completeTimer();
      return;
    }

    if (timerDisplay !== null) {
      timerDisplay.textContent = formatRemaining(remainingMs(timer, Date.now()));
    }
    if (pauseButton !== null) {
      pauseButton.hidden = false;
      pauseButton.textContent =
        timer.pausedAt === undefined ? copy.cooking.pause : copy.cooking.resume;
    }
    if (cancelButton !== null) {
      cancelButton.hidden = false;
    }
  };

  const startTimerFor = (minutes: number): void => {
    timer = startTimer(minutes * 60_000, Date.now());
    if (interval !== undefined) {
      window.clearInterval(interval);
    }
    interval = window.setInterval(renderTimer, 250);
    renderTimer();
  };

  for (const startButton of page.querySelectorAll<HTMLButtonElement>(
    '[data-cooking-timer-start]',
  )) {
    startButton.addEventListener('click', () => {
      let minutes = Number(startButton.dataset['timerMinutes']);
      if (startButton === startControl) {
        const currentStep = page.querySelector<HTMLElement>('section.step[aria-current="step"]');
        minutes = Number(currentStep?.dataset['timerMinutes']);
      }
      if (!Number.isInteger(minutes) || minutes < 1) {
        return;
      }

      updateStartControl();
      page.addEventListener('cooking:step', () => {
        updateStartControl();
      });

      if (timer !== undefined) {
        pendingMinutes = minutes;
        if (dialog !== null) {
          dialog.open = true;
        }
        return;
      }

      startTimerFor(minutes);
    });
  }

  keepButton?.addEventListener('click', () => {
    pendingMinutes = undefined;
    closeDialog();
  });

  replaceButton?.addEventListener('click', () => {
    if (pendingMinutes !== undefined) {
      startTimerFor(pendingMinutes);
    }
    pendingMinutes = undefined;
    closeDialog();
  });

  pauseButton?.addEventListener('click', () => {
    if (timer === undefined) {
      return;
    }

    timer =
      timer.pausedAt === undefined ? pauseTimer(timer, Date.now()) : resumeTimer(timer, Date.now());
    renderTimer();
  });

  cancelButton?.addEventListener('click', () => {
    clearTimer();
  });

  acknowledge?.addEventListener('click', () => {
    if (alertRegion !== null) {
      alertRegion.hidden = true;
    }
    clearTimer();
  });

  page.addEventListener('cooking:finish', () => {
    clearTimer();
  });
  page.querySelector('[data-cooking-exit]')?.addEventListener('click', () => {
    clearTimer();
  });
  window.addEventListener('beforeunload', () => {
    clearTimer();
  });
  document.addEventListener('visibilitychange', () => {
    renderTimer();
  });
};
