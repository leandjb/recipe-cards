import { initIngredientChecklist } from '../ingredient-checklist.ts';
import { copy } from '../../lib/copy/es-co.ts';
import {
  createStepper,
  parseStepFragment,
  toStepFragment,
  type Stepper,
} from '../../lib/cooking/stepper.ts';

export const initCookingPage = (root: Document | HTMLElement = document): void => {
  const page =
    root instanceof HTMLElement && root.matches('[data-cooking-root]')
      ? root
      : root.querySelector<HTMLElement>('[data-cooking-root]');
  if (page === null) {
    return;
  }

  page.classList.remove('no-js');

  const slug = page.dataset['recipeSlug'];
  if (slug !== undefined) {
    initIngredientChecklist(slug, root);
  }

  const steps = [...page.querySelectorAll<HTMLElement>('section.step')];
  if (steps.length === 0) {
    return;
  }

  const previous = page.querySelector<HTMLButtonElement>('[data-cooking-previous]');
  const next = page.querySelector<HTMLButtonElement>('[data-cooking-next]');
  const nav = page.querySelector<HTMLElement>('.cooking-page__nav');
  const caption = page.querySelector<HTMLElement>('[data-cooking-progress]');
  const progress = page.querySelector<HTMLProgressElement>('[data-cooking-progress-bar]');
  const finish = page.querySelector<HTMLElement>('#fin');

  let stepper = createStepper(steps.length, parseStepFragment(window.location.hash, steps.length));

  const updateHistory = (): void => {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}${toStepFragment(stepper.index)}`,
    );
  };

  const focusHeading = (): void => {
    const heading = steps[stepper.index]?.querySelector<HTMLElement>('h2');
    heading?.focus();
  };

  const showFinish = (): void => {
    for (const step of steps) {
      step.removeAttribute('aria-current');
    }
    finish?.setAttribute('aria-current', 'finish');
    if (nav !== null) {
      nav.hidden = true;
    }
    page.dispatchEvent(new CustomEvent('cooking:finish'));
  };

  const render = (focus = true): void => {
    steps.forEach((step, index) => {
      if (index === stepper.index) {
        step.setAttribute('aria-current', 'step');
      } else {
        step.removeAttribute('aria-current');
      }
    });
    finish?.removeAttribute('aria-current');
    if (nav !== null) {
      nav.hidden = false;
    }
    if (previous !== null) {
      previous.disabled = stepper.isFirst;
    }
    if (next !== null) {
      next.textContent = stepper.isLast ? copy.cooking.finish : copy.cooking.next;
    }
    if (caption !== null) {
      caption.textContent = copy.cooking.stepLabel(stepper.index + 1, steps.length);
    }
    if (progress !== null) {
      progress.value = stepper.index + 1;
      progress.setAttribute('aria-label', copy.cooking.stepLabel(stepper.index + 1, steps.length));
    }
    const minutes = steps[stepper.index]?.dataset['timerMinutes'];
    page.dispatchEvent(
      new CustomEvent('cooking:step', {
        detail: {
          minutes: minutes === undefined ? undefined : Number(minutes),
        },
      }),
    );
    updateHistory();
    if (focus) {
      focusHeading();
    }
  };

  const moveTo = (nextStepper: Stepper): void => {
    stepper = nextStepper;
    render();
  };

  previous?.addEventListener('click', () => {
    if (!stepper.isFirst) {
      moveTo(stepper.previous());
    }
  });

  next?.addEventListener('click', () => {
    if (stepper.isLast) {
      showFinish();
    } else {
      moveTo(stepper.next());
    }
  });

  const keyTargetIsEditable = (target: EventTarget | null): boolean =>
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable);

  root.addEventListener('keydown', (event: Event) => {
    if (!(event instanceof KeyboardEvent) || keyTargetIsEditable(event.target)) {
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault();
      if (stepper.isLast) {
        showFinish();
      } else {
        moveTo(stepper.next());
      }
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault();
      if (!stepper.isFirst) {
        moveTo(stepper.previous());
      }
    }
  });

  render();
};
