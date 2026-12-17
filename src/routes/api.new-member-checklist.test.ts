import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { NewMemberChecklistServiceServer } from 'src/services/newMemberChecklistService.server';
import { ProfileServiceServer } from 'src/services/profileService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action, loader } from './api.new-member-checklist';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/profileService.server');
vi.mock('src/services/newMemberChecklistService.server');

const setup = (opts: { authed?: boolean; profileId?: number | null } = {}) => {
  const getClaims = vi
    .fn()
    .mockResolvedValue(opts.authed === false ? { data: null } : { data: { claims: { sub: 'a1' } } });

  (createSupabaseServerClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    client: { auth: { getClaims } },
    headers: new Headers(),
  });

  (ProfileServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(function () {
    return {
      getByAuthId: vi
        .fn()
        .mockResolvedValue(opts.profileId === null ? null : { id: opts.profileId ?? 7 }),
    };
  });

  const getSteps = vi.fn().mockResolvedValue(['download_app']);
  const complete = vi.fn().mockResolvedValue(undefined);
  const undo = vi.fn().mockResolvedValue(undefined);

  (NewMemberChecklistServiceServer as unknown as ReturnType<typeof vi.fn>).mockImplementation(
    function () {
      return { getSteps, complete, undo };
    },
  );

  return { getSteps, complete, undo };
};

const req = (method: string, body?: unknown) =>
  new Request('http://localhost/api/new-member-checklist', {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });

// biome-ignore lint/suspicious/noExplicitAny: minimal route args stub
const args = (request: Request) => ({ request, params: {}, context: {} }) as any;

describe('new member checklist api', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns the steps saved for the logged in profile', async () => {
    const { getSteps } = setup();

    const res = (await loader(args(req('GET')))) as Response;

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ steps: ['download_app'] });
    expect(getSteps).toHaveBeenCalledWith(7);
  });

  it('refuses logged out visitors', async () => {
    const { getSteps } = setup({ authed: false });

    const res = (await loader(args(req('GET')))) as Response;

    expect(res.status).toBe(401);
    expect(getSteps).not.toHaveBeenCalled();
  });

  it('refuses accounts without a profile', async () => {
    const { complete } = setup({ profileId: null });

    const res = (await action(args(req('POST', { step: 'dismissed' })))) as Response;

    expect(res.status).toBe(401);
    expect(complete).not.toHaveBeenCalled();
  });

  it('saves a completed step', async () => {
    const { complete } = setup();

    const res = (await action(args(req('POST', { step: 'download_app' })))) as Response;

    expect(res.status).toBe(200);
    expect(complete).toHaveBeenCalledWith(7, 'download_app');
  });

  it('removes a step', async () => {
    const { undo } = setup();

    const res = (await action(args(req('DELETE', { step: 'dismissed' })))) as Response;

    expect(res.status).toBe(200);
    expect(undo).toHaveBeenCalledWith(7, 'dismissed');
  });

  it('rejects an unknown step', async () => {
    const { complete } = setup();

    const res = (await action(args(req('POST', { step: 'everything' })))) as Response;

    expect(res.status).toBe(400);
    expect(complete).not.toHaveBeenCalled();
  });

  it('rejects other methods', async () => {
    const { complete } = setup();

    const res = (await action(args(req('PUT', { step: 'dismissed' })))) as Response;

    expect(res.status).toBe(405);
    expect(complete).not.toHaveBeenCalled();
  });
});
