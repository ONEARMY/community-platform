import { UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.academy-v2';

const getAcademy = vi.hoisted(() => vi.fn());

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: {}, headers: new Headers() }),
}));
vi.mock('src/services/academyService.server', () => ({
  AcademyServiceServer: class {
    get = getAcademy;
  },
}));
vi.mock('src/pages/Academy/NativeAcademyPage', () => ({ NativeAcademyPage: () => null }));
vi.mock('src/pages/NotFound/NotFound', () => ({ NotFoundPage: () => null }));

const load = async (roles?: UserRole[]) => {
  const context = new RouterContextProvider();
  context.set(
    sessionContext,
    roles ? { authId: 'auth-id', profileId: 1, username: 'user', roles } : null,
  );

  const { data, init } = await loader({
    request: new Request('http://localhost/academy-v2'),
    context,
    params: {},
  } as unknown as Parameters<typeof loader>[0]);

  return { academy: data.academy, status: init?.status ?? 200 };
};

describe('_.academy-v2 loader', () => {
  beforeEach(() => {
    getAcademy.mockReset().mockResolvedValue({ title: 'Welcome', content: null });
  });

  it('is a 404 for logged-out visitors, without loading the content', async () => {
    expect(await load()).toEqual({ academy: null, status: 404 });
    expect(getAcademy).not.toHaveBeenCalled();
  });

  it('is a 404 for members who are not beta testers, without loading the content', async () => {
    expect(await load([UserRole.SUBSCRIBER])).toEqual({ academy: null, status: 404 });
    expect(getAcademy).not.toHaveBeenCalled();
  });

  it.each([UserRole.BETA_TESTER, UserRole.ADMIN])('opens for the %s role', async (role) => {
    expect(await load([role])).toEqual({
      academy: { title: 'Welcome', bodyHtml: '' },
      status: 200,
    });
  });
});
