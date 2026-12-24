// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAlert } from '../../../src/client/cooking/alert';
import { initTimerView } from '../../../src/client/cooking/timer-view';
import { copy } from '../../../src/lib/copy/es-co';

const requireElement = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (element === null) {
    throw new Error(`Missing test element: ${selector}`);
  }
  return element;
};

const requireButton = (selector: string): HTMLButtonElement =>
  requireElement(selector) as HTMLButtonElement;

const requireDialog = (selector: string): HTMLDialogElement =>
  requireElement(selector) as HTMLDialogElement;

describe('Cooking timer view', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z'));
    document.body.innerHTML = `
      <main data-cooking-root>
        <button data-cooking-timer-start data-timer-minutes="1">Iniciar 1 minutos</button>
        <button data-cooking-timer-start data-timer-minutes="30">Iniciar 30 minutos</button>
        <span data-cooking-timer></span>
        <button data-cooking-pause hidden>Pausar</button>
        <button data-cooking-cancel hidden>Cancelar</button>
        <div role="alert" aria-live="assertive" data-cooking-alert hidden>
          <span data-cooking-alert-text></span>
          <button data-cooking-acknowledge>Entendido</button>
        </div>
        <dialog data-cooking-timer-dialog>
          <button data-cooking-keeps-timer>Seguir con el actual</button>
          <button data-cooking-replaces-timer>Cambiar temporizador</button>
        </dialog>
      </main>
    `;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts a countdown and advances wall-clock time', () => {
    // Arrange
    initTimerView(document);
    const start = requireButton('[data-timer-minutes="1"]');
    const timer = requireElement('[data-cooking-timer]');

    // Act
    start.click();
    vi.advanceTimersByTime(2_000);

    // Assert
    expect(timer.textContent.trim()).toBe('00:58');
  });

  it('pauses, resumes and cancels a timer', () => {
    // Arrange
    initTimerView(document);
    requireButton('[data-timer-minutes="1"]').click();
    vi.advanceTimersByTime(10_000);
    const pause = requireButton('[data-cooking-pause]');
    const cancel = requireButton('[data-cooking-cancel]');

    // Act
    pause.click();
    vi.advanceTimersByTime(30_000);
    const paused = requireElement('[data-cooking-timer]').textContent.trim();
    requireButton('[data-cooking-pause]').click();
    vi.advanceTimersByTime(2_000);
    const resumed = requireElement('[data-cooking-timer]').textContent.trim();
    cancel.click();

    // Assert
    expect(paused).toBe('00:50');
    expect(resumed).toBe('00:48');
    expect(cancel.hidden).toBe(true);
  });

  it('keeps or replaces an existing timer through the dialog', () => {
    // Arrange
    initTimerView(document);
    const oneMinute = requireButton('[data-timer-minutes="1"]');
    const thirtyMinutes = requireButton('[data-timer-minutes="30"]');
    const dialog = requireDialog('[data-cooking-timer-dialog]');

    // Act
    oneMinute.click();
    thirtyMinutes.click();
    const openBeforeKeep = dialog.open;
    const keep = requireButton('[data-cooking-keeps-timer]');
    keep.click();
    const kept = requireElement('[data-cooking-timer]').textContent.trim();
    thirtyMinutes.click();
    const replace = requireButton('[data-cooking-replaces-timer]');
    replace.click();
    const replaced = requireElement('[data-cooking-timer]').textContent.trim();

    // Assert
    expect(openBeforeKeep).toBe(true);
    expect(kept).toBe('01:00');
    expect(replaced).toBe('30:00');
  });

  it('shows and acknowledges completion after wall-clock time elapses', () => {
    // Arrange
    initTimerView(document);
    requireButton('[data-timer-minutes="1"]').click();
    vi.setSystemTime(new Date('2026-12-24T12:02:00Z'));

    // Act
    document.dispatchEvent(new Event('visibilitychange'));
    const alert = requireElement('[data-cooking-alert]');
    const alertText = requireElement('[data-cooking-alert-text]');

    // Assert
    expect(alert.hidden).toBe(false);
    expect(alertText.textContent.trim()).toBe(copy.cooking.timerDone(1));
    requireButton('[data-cooking-acknowledge]').click();
    expect(alert.hidden).toBe(true);
  });
});

describe('Cooking timer alert', () => {
  it('plays three beeps and vibrates, and stays safe without audio or vibration', () => {
    // Arrange
    const oscillators: Array<{
      frequency: { value: number };
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
      connect: ReturnType<typeof vi.fn>;
    }> = [];
    const destination = {};
    const context = {
      currentTime: 0,
      destination,
      createOscillator: vi.fn(() => {
        const oscillator = {
          frequency: { value: 0 },
          start: vi.fn(),
          stop: vi.fn(),
          connect: vi.fn(),
        };
        oscillators.push(oscillator);
        return oscillator;
      }),
    };
    const vibrate = vi.fn();
    const alertWithAudio = createAlert({
      audioContextFactory: () => context,
      navigator: { vibrate } as unknown as Navigator,
    });
    const alertWithoutSupport = createAlert({
      navigator: {},
    });

    // Act
    alertWithAudio.play();
    alertWithoutSupport.play();

    // Assert
    expect(oscillators).toHaveLength(3);
    expect(oscillators.every((oscillator) => oscillator.frequency.value === 880)).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([300, 150, 300]);
  });
});
