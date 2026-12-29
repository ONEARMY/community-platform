import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';
import { ProblemReportServiceServer } from 'src/services/problemReportService.server';
import { getTurnstileSiteKey, isTurnstileTokenValid } from 'src/services/turnstile.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action, loader } from './api.reports';

vi.mock('src/repository/supabase.server');
vi.mock('src/repository/supabaseAdmin.server');
vi.mock('src/services/problemReportService.server');
vi.mock('src/services/turnstile.server');

const create = vi.fn();
const notifyTeam = vi.fn();

const contextFor = (isLoggedIn: boolean) => {
  const context = new RouterContextProvider();
  context.set(
    sessionContext,
    isLoggedIn ? { authId: 'auth-id', profileId: 7, username: 'maker', roles: [] } : null,
  );
  return context;
};

const VALUES = {
  email: 'visitor@example.com',
  reason: 'bug',
  page: 'https://example.com/library',
  details: 'It broke',
  'cf-turnstile-token': 'token',
};

const send = async (values: Record<string, string | File> = {}, isLoggedIn = false) => {
  const body = new FormData();
  for (const [name, value] of Object.entries({ ...VALUES, ...values })) {
    body.append(name, value);
  }
  const request = { method: 'POST', formData: async () => body } as unknown as Request;
  const response: Response = await action({
    request,
    params: {},
    context: contextFor(isLoggedIn),
  } as any);

  return { status: response.status, error: (await response.json()).error };
};

beforeEach(() => {
  vi.clearAllMocks();
  create.mockResolvedValue(100000);
  vi.mocked(ProblemReportServiceServer).mockImplementation(function () {
    return { create, notifyTeam } as any;
  });
  vi.mocked(createSupabaseAdminServerClient).mockReturnValue({} as any);
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {
      auth: { getClaims: async () => ({ data: { claims: { email: 'account@example.com' } } }) },
    },
    headers: new Headers(),
  } as any);
  vi.mocked(getTurnstileSiteKey).mockResolvedValue('site-key');
  vi.mocked(isTurnstileTokenValid).mockResolvedValue(true);
});

describe('reports loader', () => {
  it('gives the key for the human check', async () => {
    expect(await (await loader()).json()).toEqual({ turnstileSiteKey: 'site-key' });
  });
});

describe('reports action', () => {
  it('saves a report from a logged-out visitor and tells the team', async () => {
    const { status } = await send();
    const report = {
      email: 'visitor@example.com',
      reason: 'bug',
      page: 'https://example.com/library',
      details: 'It broke',
      profileId: null,
    };

    expect(status).toBe(201);
    expect(create).toHaveBeenCalledWith(report, []);
    expect(notifyTeam).toHaveBeenCalledWith(100000, report);
  });

  it('uses the account of a logged-in member, whatever email is sent', async () => {
    await send({ email: 'someone-else@example.com' }, true);

    expect(isTurnstileTokenValid).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'account@example.com', profileId: 7 }),
      [],
    );
  });

  it('refuses a visitor who fails the human check', async () => {
    vi.mocked(isTurnstileTokenValid).mockResolvedValue(false);

    const { status, error } = await send();

    expect(status).toBe(400);
    expect(error).toMatch('human');
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    [{ email: 'nope' }, 'email address'],
    [{ reason: 'praise' }, 'Choose a reason'],
    [{ page: ' ' }, "couldn't find the page"],
    [{ details: '' }, 'Add some details'],
    [{ details: 'a'.repeat(5001) }, 'up to 5000 characters'],
    [{ screenshots: new File(['x'], 'a.svg', { type: 'image/svg+xml' }) }, 'PNG, JPEG'],
  ])('refuses %o', async (values, message) => {
    const { status, error } = await send(values as Record<string, string | File>);

    expect(status).toBe(400);
    expect(error).toContain(message);
    expect(isTurnstileTokenValid).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it('says when the report could not be saved', async () => {
    create.mockRejectedValue(new Error('failed'));

    expect((await send()).status).toBe(500);
    expect(notifyTeam).not.toHaveBeenCalled();
  });
});
