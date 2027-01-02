import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { type AcademyMenuLink, UserRole } from 'oa-shared';
import { createRoutesStub, Link, RouterContextProvider } from 'react-router';
import { sessionContext } from 'src/context';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AcademyLayout, { loader, shouldRevalidate } from './_._academy-v2';
import AcademyPage from './_._academy-v2.academy-v2.$';

const getPublishedMenu = vi.hoisted(() => vi.fn());

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: {}, headers: new Headers() }),
}));
vi.mock('src/services/academyService.server', () => ({
  AcademyServiceServer: class {
    getPublishedMenu = getPublishedMenu;
  },
}));
vi.mock('src/pages/Academy/NativeAcademyPage', () => ({
  NativeAcademyPage: ({ menu, page }: { menu: AcademyMenuLink[]; page: { title: string } }) => (
    <>
      <h1>{page.title}</h1>
      {menu.map(({ slug, name }) => (
        <Link key={slug} to={`/academy-v2/${slug}`}>
          {name}
        </Link>
      ))}
    </>
  ),
}));
vi.mock('src/pages/NotFound/NotFound', () => ({ NotFoundPage: () => null }));

const menu = [
  { page_id: 1, level: 1, name: 'Welcome', slug: 'welcome' },
  { page_id: 2, level: 1, name: 'Build', slug: 'build' },
];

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

  return { menu: data.menu, status: init?.status ?? 200 };
};

describe('_._academy-v2', () => {
  beforeEach(() => {
    getPublishedMenu.mockReset().mockResolvedValue(menu);
  });

  it.each([undefined, [UserRole.SUBSCRIBER]])(
    'is a 404 without the menu for the roles %s',
    async (roles) => {
      expect(await load(roles)).toEqual({ menu: [], status: 404 });
      expect(getPublishedMenu).not.toHaveBeenCalled();
    },
  );

  it.each([UserRole.BETA_TESTER, UserRole.ADMIN])('loads the menu for the %s role', async (role) => {
    expect(await load([role])).toEqual({ menu, status: 200 });
  });

  it('loads the menu once while moving between pages', async () => {
    const loadMenu = vi.fn(() => ({ menu }));
    const Stub = createRoutesStub([
      {
        Component: AcademyLayout,
        loader: loadMenu,
        shouldRevalidate,
        children: [
          {
            path: '/academy-v2/*',
            Component: AcademyPage,
            loader: ({ params }) => ({ academy: { page: { title: `Page: ${params['*']}` } } }),
          },
        ],
      },
    ]);
    render(<Stub initialEntries={['/academy-v2']} />);

    expect(await screen.findByRole('heading', { name: 'Page:' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Build' }));
    expect(await screen.findByRole('heading', { name: 'Page: build' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Welcome' }));
    expect(await screen.findByRole('heading', { name: 'Page: welcome' })).toBeInTheDocument();

    expect(loadMenu).toHaveBeenCalledTimes(1);
  });
});
