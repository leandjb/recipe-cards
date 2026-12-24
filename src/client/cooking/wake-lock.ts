interface WakeLockSentinel {
  readonly release: () => void | Promise<void>;
}

interface WakeLockNavigator {
  readonly wakeLock?: {
    readonly request: (type: 'screen') => Promise<WakeLockSentinel>;
  };
}

interface WakeLockDocument {
  readonly visibilityState: string;
  readonly addEventListener: (type: 'visibilitychange', listener: () => void) => void;
}

interface WakeLockOptions {
  readonly navigator: WakeLockNavigator;
  readonly document: WakeLockDocument;
}

export interface CookingWakeLock {
  readonly acquire: () => Promise<void>;
  readonly release: () => Promise<void>;
}

export const createWakeLock = ({ navigator, document }: WakeLockOptions): CookingWakeLock => {
  let sentinel: WakeLockSentinel | undefined;

  const acquire = async (): Promise<void> => {
    if (navigator.wakeLock === undefined || document.visibilityState !== 'visible') {
      return;
    }

    try {
      sentinel = await navigator.wakeLock.request('screen');
    } catch {
      sentinel = undefined;
    }
  };

  const release = async (): Promise<void> => {
    if (sentinel === undefined) {
      return;
    }

    const current = sentinel;
    sentinel = undefined;
    try {
      await current.release();
    } catch {
      return;
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void acquire();
    }
  });

  return { acquire, release };
};
