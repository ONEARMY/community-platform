import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TURNSTILE_TEST_SITE_KEY } from '@/components/ui/turnstile';
import { getSecret } from './secretsService.server';
import { isTurnstileTokenValid } from './turnstile.server';

vi.mock('./secretsService.server');

const fetchMock = vi.fn();

const setSecrets = (secrets: Record<string, string>) =>
  vi.mocked(getSecret).mockImplementation(async (name, fallback) => {
    const value = secrets[name] ?? fallback;

    if (value === undefined) {
      throw new Error(`${name} not found`);
    }

    return value;
  });

describe('isTurnstileTokenValid', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it.each([true, false])('returns what Cloudflare decides: %s', async (success) => {
    setSecrets({ TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret' });
    fetchMock.mockResolvedValue(Response.json({ success }));

    expect(await isTurnstileTokenValid('token')).toBe(success);
    expect(Object.fromEntries(fetchMock.mock.calls[0][1].body)).toEqual({
      secret: 'secret',
      response: 'token',
    });
  });

  it('only uses the test secret with the test site key', async () => {
    setSecrets({ TURNSTILE_SITE_KEY: TURNSTILE_TEST_SITE_KEY });
    fetchMock.mockResolvedValue(Response.json({ success: true }));
    expect(await isTurnstileTokenValid('token')).toBe(true);

    setSecrets({ TURNSTILE_SITE_KEY: 'site' });
    await expect(isTurnstileTokenValid('token')).rejects.toThrow('TURNSTILE_SECRET_KEY');
  });
});
