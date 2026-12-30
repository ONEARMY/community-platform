import { UserRole } from 'oa-shared';
import { RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.academy-v2.$';

const getPublishedMenu = vi.hoisted(() => vi.fn());
const getPage = vi.hoisted(() => vi.fn());
const getPageBySlug = vi.hoisted(() => vi.fn());

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: {}, headers: new Headers() }),
}));
vi.mock('src/services/academyService.server', () => ({
  AcademyServiceServer: class {
    getPublishedMenu = getPublishedMenu;
    getPage = getPage;
    getPageBySlug = getPageBySlug;
  },
}));
vi.mock('src/pages/Academy/NativeAcademyPage', () => ({ NativeAcademyPage: () => null }));
vi.mock('src/pages/NotFound/NotFound', () => ({ NotFoundPage: () => null }));

const page = {
  id: 1,
  title: 'Welcome',
  slug: 'welcome',
  content: null,
  isDraft: false,
  modifiedAt: '2026-12-23T10:00:00+00:00',
  modifiedBy: { username: 'dave', displayName: 'Dave' },
};

const menu = [{ page_id: 1, level: 1, name: 'Welcome', slug: 'welcome' }];

const request = (roles?: UserRole[], slug = '', headers?: HeadersInit) => {
  const context = new RouterContextProvider();
  context.set(
    sessionContext,
    roles ? { authId: 'auth-id', profileId: 1, username: 'user', roles } : null,
  );

  return loader({
    request: new Request('http://localhost/academy-v2', { headers }),
    context,
    params: { '*': slug },
  } as unknown as Parameters<typeof loader>[0]);
};

type AcademyData = Exclude<Awaited<ReturnType<typeof loader>>, Response>;

const load = async (roles?: UserRole[], slug = '') => {
  const { data, init } = (await request(roles, slug)) as AcademyData;

  return { academy: data.academy, status: init?.status ?? 200 };
};

const getCacheControl = async (headers?: HeadersInit) => {
  const { init } = (await request([UserRole.ADMIN], '', headers)) as AcademyData;

  return new Headers(init?.headers).get('Cache-Control');
};

describe('_.academy-v2.$ loader', () => {
  beforeEach(() => {
    getPublishedMenu.mockReset().mockResolvedValue(menu);
    getPage.mockReset().mockResolvedValue(page);
  });

  it('is a 404 for logged-out visitors, without loading the content', async () => {
    expect(await load()).toEqual({ academy: null, status: 404 });
    expect(getPublishedMenu).not.toHaveBeenCalled();
  });

  it('is a 404 for members who are not beta testers, without loading the content', async () => {
    expect(await load([UserRole.SUBSCRIBER])).toEqual({ academy: null, status: 404 });
    expect(getPublishedMenu).not.toHaveBeenCalled();
  });

  it.each([UserRole.BETA_TESTER, UserRole.ADMIN])('opens for the %s role', async (role) => {
    expect(await load([role])).toMatchObject({
      academy: { menu, page: { id: 1, title: 'Welcome', bodyHtml: '', isDraft: false } },
      status: 200,
    });
    expect(getPage).toHaveBeenCalledWith(1);
  });

  it('opens without a page when the menu is empty', async () => {
    getPublishedMenu.mockResolvedValue([]);

    expect(await load([UserRole.ADMIN])).toEqual({
      academy: { menu: [], page: null },
      status: 200,
    });
  });

  it('opens a page from its address, slashes included', async () => {
    getPageBySlug.mockResolvedValue({ ...page, title: 'Guide', slug: 'guides/platform' });

    expect((await load([UserRole.BETA_TESTER], 'guides/platform')).academy?.page?.title).toBe('Guide');
    expect(getPageBySlug).toHaveBeenCalledWith('guides/platform');
  });

  it('ignores a slash at the end of the address', async () => {
    getPageBySlug.mockResolvedValue({ ...page, slug: 'guides/platform' });

    expect((await load([UserRole.BETA_TESTER], 'guides/platform/')).status).toBe(200);
    expect(getPageBySlug).toHaveBeenCalledWith('guides/platform');
  });

  it('is a 404 for an address with no page', async () => {
    getPageBySlug.mockResolvedValue(null);

    expect((await load([UserRole.ADMIN], 'missing')).status).toBe(404);
  });

  it('tells only admins who edited the page last', async () => {
    const forAdmin = await load([UserRole.ADMIN]);
    const forTester = await load([UserRole.BETA_TESTER]);

    expect(forAdmin.academy?.page?.lastEdit).toEqual({ at: page.modifiedAt, by: page.modifiedBy });
    expect(forTester.academy?.page?.lastEdit).toBeNull();
  });

  it('redirects from an old address to the new one', async () => {
    getPageBySlug.mockResolvedValue(page);

    const response = (await request([UserRole.BETA_TESTER], 'old/welcome')) as Response;

    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe('/academy-v2/welcome');
  });

  it('does not give away the new address of a draft', async () => {
    getPageBySlug.mockResolvedValue({ ...page, isDraft: true });

    expect((await load([UserRole.BETA_TESTER], 'old/welcome')).status).toBe(404);
  });

  it('opens a draft for admins only', async () => {
    getPageBySlug.mockResolvedValue({ ...page, slug: 'draft', isDraft: true });

    expect((await load([UserRole.ADMIN], 'draft')).academy?.page?.isDraft).toBe(true);
    expect((await load([UserRole.BETA_TESTER], 'draft')).status).toBe(404);
  });

  it('lets the browser reuse a page it loaded ahead of a click, but nothing else', async () => {
    expect(await getCacheControl({ 'Sec-Purpose': 'prefetch' })).toBe('private, max-age=10');
    expect(await getCacheControl()).toBeNull();
  });
});
