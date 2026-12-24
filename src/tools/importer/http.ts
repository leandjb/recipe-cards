// Polite HTTP access to MedlinePlus: one request per second, a User-Agent that names the
// project, and up to three retries of rate-limit and server errors with growing waits.
// Dependencies are injected so tests use a fake clock and a fake fetch.
export const USER_AGENT = 'CasaIcacoImporter/1.0 (+https://github.com/leandjb/recipe-cards)';

export const MIN_INTERVAL_MS = 1000;
export const RETRY_DELAYS_MS = Object.freeze([2000, 4000, 8000]);

export interface FetcherDependencies {
  readonly fetch: (url: string, init?: RequestInit) => Promise<Response>;
  readonly sleep: (ms: number) => Promise<void>;
  readonly now: () => number;
}

export type PoliteFetcher = (url: string) => Promise<Response>;

const isRetryable = (status: number): boolean => status === 429 || status >= 500;

export function createPoliteFetcher({ fetch, sleep, now }: FetcherDependencies): PoliteFetcher {
  let lastRequestAt: number | null = null;

  const send = async (url: string): Promise<Response> => {
    if (lastRequestAt !== null) {
      const wait = lastRequestAt + MIN_INTERVAL_MS - now();
      if (wait > 0) {
        await sleep(wait);
      }
    }
    lastRequestAt = now();
    return fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  };

  return async (url) => {
    for (let attempt = 0; ; attempt += 1) {
      const response = await send(url);
      if (response.ok) {
        return response;
      }
      const delay = RETRY_DELAYS_MS[attempt];
      if (!isRetryable(response.status) || delay === undefined) {
        throw new Error(`HTTP ${String(response.status)} for ${url}`);
      }
      await sleep(delay);
    }
  };
}

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
