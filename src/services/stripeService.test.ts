import { afterEach, describe, expect, it, vi } from 'vitest';
import { stripeService } from './stripeService';

vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

describe('lookupReferralCode', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('aborts a stalled request and returns unavailable after ten seconds', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn((_url: string, options: RequestInit) => new Promise<Response>((_, reject) => {
      options.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    vi.stubGlobal('fetch', fetchMock);

    const lookup = stripeService.lookupReferralCode('MARIO-2345');
    await vi.advanceTimersByTimeAsync(10_000);

    expect(await lookup).toEqual({ ok: false, reason: 'unavailable' });
    expect(fetchMock.mock.calls[0][1].signal?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('clears the timeout for completed requests and returns the normalized code', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ displayName: 'Mario' })));

    expect(await stripeService.lookupReferralCode(' mario-2345 ')).toEqual({
      ok: true,
      code: 'MARIO-2345',
      displayName: 'Mario',
    });
    expect(vi.getTimerCount()).toBe(0);
  });
});
