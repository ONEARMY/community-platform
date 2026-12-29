import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import { UserPanelContext } from 'src/pages/Admin/UserPanel/UserPanelContext';
import { FactoryAdminProfile } from 'src/test/factories/profile';
import { describe, expect, it, vi } from 'vitest';
import { ProfilesPage } from './ProfilesPage';

const profiles = [
  FactoryAdminProfile({
    id: 4,
    displayName: 'Maker One',
    username: 'maker',
    country: 'Netherlands',
    about: 'I shred plastic',
    roles: ['admin'],
    email: 'maker@example.com',
    emailConfirmed: false,
    lastSignInAt: new Date('2026-12-01T10:00:00Z'),
    profileTypeId: 2,
    profileTypeName: 'Workspace',
    badges: ['Pro', 'Supporter'],
  }),
];

const renderPage = (
  props: Partial<Parameters<typeof ProfilesPage>[0]> = {},
  url = '/admin/profiles',
) => {
  const router = createMemoryRouter(
    [
      {
        path: '/admin/profiles',
        element: (
          <ProfilesPage
            profiles={profiles}
            profileTypes={[{ id: 2, displayName: 'Workspace', isSpace: true }]}
            roles={['admin', 'editor']}
            search={null}
            profileType={null}
            role={null}
            page={1}
            totalPages={1}
            totalCount={profiles.length}
            {...props}
          />
        ),
      },
    ],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

const renderWithPanel = () => {
  const openUserPanel = vi.fn();
  render(
    <UserPanelContext.Provider value={{ openProfileId: null, openUserPanel }}>
      <MemoryRouter>
        <ProfilesPage
          profiles={profiles}
          profileTypes={[]}
          roles={[]}
          search={null}
          profileType={null}
          role={null}
          page={1}
          totalPages={1}
          totalCount={profiles.length}
        />
      </MemoryRouter>
    </UserPanelContext.Provider>,
  );
  return openUserPanel;
};

describe('ProfilesPage', () => {
  it('lists each profile with its profile and auth fields', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Profiles' })).toBeInTheDocument();
    const cells = within(screen.getByText('Maker One').closest('tr')!).getAllByRole('cell');
    expect(cells.map((cell) => cell.textContent)).toEqual([
      'Maker One',
      '@maker',
      'Netherlands',
      'I shred plastic',
      'admin',
      'maker@example.com',
      'No',
      '1 Dec 2026',
      'Workspace',
      'Pro, Supporter',
      'Edit',
    ]);
  });

  it('opens the user panel from a name', () => {
    const openUserPanel = renderWithPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Maker One' }));

    expect(openUserPanel).toHaveBeenCalledWith(4);
  });

  it('shows never for a profile that has not signed in', () => {
    renderPage({ profiles: [FactoryAdminProfile({ displayName: 'New', lastSignInAt: null })] });

    expect(screen.getByText('Never')).toBeInTheDocument();
  });

  it('names a profile without a username or name', () => {
    renderPage({ profiles: [FactoryAdminProfile({ id: 9, displayName: '', username: null })] });

    expect(screen.getByRole('button', { name: 'No name yet' })).toBeInTheDocument();
  });

  it('opens the panel in edit mode from the Edit button', () => {
    const openUserPanel = renderWithPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Maker One' }));

    expect(openUserPanel).toHaveBeenCalledWith(4, { isEditing: true });
  });

  it('shows an empty state', () => {
    renderPage({ profiles: [], totalCount: 0 });

    expect(screen.getByText('No profiles found.')).toBeInTheDocument();
  });

  it('searches by name, username or email', () => {
    const router = renderPage();

    fireEvent.change(screen.getByLabelText('Search profiles'), { target: { value: ' maker ' } });
    fireEvent.submit(screen.getByRole('search'));

    expect(router.state.location.search).toBe('?q=maker');
  });

  it('keeps the filters when searching', () => {
    const router = renderPage(
      { profileType: 2, role: 'admin' },
      '/admin/profiles?type=2&role=admin&page=3',
    );

    fireEvent.change(screen.getByLabelText('Search profiles'), { target: { value: 'maker' } });
    fireEvent.submit(screen.getByRole('search'));

    expect(router.state.location.search).toBe('?q=maker&type=2&role=admin');
  });

  it('keeps the filters when paging', () => {
    renderPage(
      { search: 'maker', profileType: 2, totalPages: 2 },
      '/admin/profiles?q=maker&type=2',
    );

    expect(screen.getByText('Next').closest('a')).toHaveAttribute(
      'href',
      '/admin/profiles?q=maker&type=2&page=2',
    );
  });
});
