import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { ShareServiceServer } from 'src/services/shareService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.share';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/shareService.server');

const contextFor = (profileId: number | null) => {
  const context = new RouterContextProvider();
  context.set(
    sessionContext,
    profileId ? { authId: 'auth-id', profileId, username: 'dave', roles: [] } : null,
  );
  return context;
};

const setup = (recorded = true) => {
  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: {},
    headers: new Headers(),
  });

  const recordShare = vi.fn().mockResolvedValue(recorded);

  (ShareServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return { recordShare };
  });

  return { recordShare };
};

const post = (body: unknown, profileId: number | null = 1) =>
  action({
    request: new Request('http://localhost/api/share', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
    params: {},
    context: contextFor(profileId),
  } as any) as Promise<Response>;

describe('record a share', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks signed-out visitors to log in', async () => {
    const { recordShare } = setup();

    const res = await post({ method: 'copy_link' }, null);

    expect(res.status).toBe(401);
    expect(recordShare).not.toHaveBeenCalled();
  });

  it.each(['email', undefined, 3])('rejects an unknown method: %s', async (method) => {
    const { recordShare } = setup();

    const res = await post({ method });

    expect(res.status).toBe(400);
    expect(recordShare).not.toHaveBeenCalled();
  });

  it.each(['share_sheet', 'copy_message', 'copy_link'])('records a %s share', async (method) => {
    const { recordShare } = setup();

    const res = await post({ method });

    expect(res.status).toBe(204);
    expect(recordShare).toHaveBeenCalledWith(1, method);
  });

  it('fails when the share is not saved', async () => {
    setup(false);

    const res = await post({ method: 'copy_link' });

    expect(res.status).toBe(500);
  });
});
