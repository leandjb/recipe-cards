import { describe, it, expect } from 'vitest';
import { createPoliteFetcher, USER_AGENT } from '../../../../src/tools/importer/http';

// A fake clock, sleep and fetch: sleeping advances the clock, and fetch answers with the
// queued statuses in order.
const setup = (statuses: number[]) => {
  let clock = 10_000;
  const sleeps: number[] = [];
  const requests: { url: string; userAgent: string | null }[] = [];
  const fetcher = createPoliteFetcher({
    now: () => clock,
    sleep: (ms) => {
      sleeps.push(ms);
      clock += ms;
      return Promise.resolve();
    },
    fetch: (url, init) => {
      requests.push({ url, userAgent: new Headers(init?.headers).get('User-Agent') });
      const status = statuses.shift() ?? 200;
      return Promise.resolve(new Response(status === 200 ? 'ok' : null, { status }));
    },
  });
  return { fetcher, sleeps, requests, advance: (ms: number) => (clock += ms) };
};

describe('createPoliteFetcher', () => {
  it('identifies itself with the project User-Agent', async () => {
    // Arrange
    const { fetcher, requests } = setup([200]);

    // Act
    await fetcher('https://medlineplus.gov/spanish/recetas/');

    // Assert
    expect(USER_AGENT).toBe('CasaIcacoImporter/1.0 (+https://github.com/leandjb/recipe-cards)');
    expect(requests).toEqual([
      { url: 'https://medlineplus.gov/spanish/recetas/', userAgent: USER_AGENT },
    ]);
  });

  it('sends at most one request per second', async () => {
    // Arrange
    const { fetcher, sleeps, advance } = setup([200, 200, 200]);

    // Act
    await fetcher('https://medlineplus.gov/a/');
    await fetcher('https://medlineplus.gov/b/');
    advance(400);
    await fetcher('https://medlineplus.gov/c/');

    // Assert
    expect(sleeps).toEqual([1000, 600]);
  });

  it('retries a rate-limited request with a longer wait each time', async () => {
    // Arrange
    const { fetcher, sleeps, requests } = setup([429, 429, 200]);

    // Act
    const response = await fetcher('https://medlineplus.gov/a/');

    // Assert
    expect(await response.text()).toBe('ok');
    expect(requests).toHaveLength(3);
    expect(sleeps).toEqual([2000, 4000]);
  });

  it('fails after three retries of a server error', async () => {
    // Arrange
    const { fetcher, sleeps, requests } = setup([503, 503, 503, 503]);

    // Act
    const result = fetcher('https://medlineplus.gov/a/');

    // Assert
    await expect(result).rejects.toThrow(/503/);
    expect(requests).toHaveLength(4);
    expect(sleeps).toEqual([2000, 4000, 8000]);
  });

  it('does not retry a missing page', async () => {
    // Arrange
    const { fetcher, sleeps, requests } = setup([404]);

    // Act
    const result = fetcher('https://medlineplus.gov/missing/');

    // Assert
    await expect(result).rejects.toThrow(/404.*missing/);
    expect(requests).toHaveLength(1);
    expect(sleeps).toEqual([]);
  });
});
