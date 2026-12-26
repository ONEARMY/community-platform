import { UserRole } from 'oa-shared';
import { sessionContext } from 'src/context';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { NotificationsSupabaseServiceServer } from 'src/services/notificationsSupabaseService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loader, middleware } from './api.news.reach-count';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/notificationsSupabaseService.server');
vi.mock('src/logger', () => ({ logger: { error: vi.fn() } }));

const getNewsReaders = vi.fn();
const selectNewsEmailRecipients = vi.fn();

const load = async (query: string) =>
  (await loader({
    request: new Request(`http://localhost/api/news/reach-count?${query}`),
    params: {},
    context: {},
  } as any)) as Response;

const passRoleCheck = (roles: UserRole[] | null) =>
  middleware[1](
    {
      context: {
        get: (key: unknown) => (key === sessionContext && roles ? { roles } : null),
      },
    } as any,
    vi.fn(),
  );

describe('news reach count', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createSupabaseServerClient).mockReturnValue({
      client: {},
      headers: new Headers(),
    } as any);
    vi.mocked(NotificationsSupabaseServiceServer).mockImplementation(function () {
      return { getNewsReaders, selectNewsEmailRecipients } as any;
    });
    getNewsReaders.mockResolvedValue(['a', 'b', 'c']);
    selectNewsEmailRecipients.mockReturnValue(['a', 'b']);
  });

  it('counts the people a post would email', async () => {
    const response = await load('contentReach=all&profileBadges=4&profileBadges=5');

    expect(await response.json()).toEqual({ count: 2 });
    expect(getNewsReaders).toHaveBeenCalledWith([4, 5]);
    expect(selectNewsEmailRecipients).toHaveBeenCalledWith(['a', 'b', 'c'], 'all');
  });

  it.each(['', 'contentReach=none', 'contentReach=all&profileBadges=pro'])(
    'rejects a request it cannot count (%s)',
    async (query) => {
      expect((await load(query)).status).toBe(400);
      expect(getNewsReaders).not.toHaveBeenCalled();
    },
  );

  it('says when the count failed', async () => {
    getNewsReaders.mockRejectedValue(new Error('down'));

    expect((await load('contentReach=all')).status).toBe(500);
  });

  it.each([[UserRole.ADMIN], [UserRole.EDITOR]])('lets %s in', (role) => {
    expect(() => passRoleCheck([role])).not.toThrow();
  });

  it.each([[null], [[]], [[UserRole.MODERATOR]]])('keeps %s out', (roles) => {
    expect(() => passRoleCheck(roles)).toThrow();
  });
});
