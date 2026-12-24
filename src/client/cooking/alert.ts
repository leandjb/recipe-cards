interface Oscillator {
  readonly frequency: { value: number };
  readonly connect: (destination: unknown) => void;
  readonly start: (time: number) => void;
  readonly stop: (time: number) => void;
}

export interface AudioContextLike {
  readonly currentTime: number;
  readonly destination: unknown;
  readonly createOscillator: () => Oscillator;
  readonly resume?: () => Promise<void>;
  readonly state?: string;
}

export interface AlertNavigator {
  readonly vibrate?: (pattern: number[]) => unknown;
}

export interface AlertOptions {
  readonly audioContextFactory?: (() => AudioContextLike) | undefined;
  readonly navigator?: AlertNavigator | undefined;
}

export interface CookingAlert {
  readonly play: () => void;
}

export const createAlert = ({
  audioContextFactory,
  navigator,
}: AlertOptions = {}): CookingAlert => ({
  play: (): void => {
    try {
      if (audioContextFactory !== undefined) {
        const context = audioContextFactory();
        if (context.state === 'suspended' && context.resume !== undefined) {
          void context.resume();
        }

        for (let index = 0; index < 3; index += 1) {
          const oscillator = context.createOscillator();
          oscillator.frequency.value = 880;
          oscillator.connect(context.destination);
          const startAt = context.currentTime + index * 0.35;
          oscillator.start(startAt);
          oscillator.stop(startAt + 0.2);
        }
      }
    } catch {
      // Autoplay and audio devices differ; the visual alert remains the fallback.
    }

    try {
      navigator?.vibrate?.([300, 150, 300]);
    } catch {
      // Vibration is optional and may be rejected without affecting cooking mode.
    }
  },
});
