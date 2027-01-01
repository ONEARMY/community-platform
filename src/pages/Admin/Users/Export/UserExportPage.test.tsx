import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExportFieldOption } from './exportFields';
import type { UserExportPageProps } from './UserExportPage';
import { UserExportPage } from './UserExportPage';

const mockToast = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));
const mockSettings = vi.hoisted(() => ({ update: vi.fn() }));

vi.mock('src/common/Toast/useToast', () => ({ useToast: () => mockToast }));
vi.mock('src/services/adminSettingsService', () => ({ adminSettingsService: mockSettings }));

const fields: ExportFieldOption[] = [
  {
    key: 'profiles.username',
    group: 'profile',
    description: 'The name in their profile link.',
    personal: true,
  },
  {
    key: 'projects_count',
    group: 'content',
    description: 'How many projects they made. Includes drafts, deleted and unapproved content.',
    personal: false,
  },
];

const defaults: UserExportPageProps = {
  count: 12,
  profileTypes: [
    { id: 1, displayName: 'Member' },
    { id: 2, displayName: 'Workspace' },
  ],
  badges: [{ id: 3, displayName: 'PRO' }],
  fields,
  standardFields: null,
  history: [
    {
      id: 1,
      createdAt: '2026-12-17T10:30:00Z',
      rowCount: 12,
      exportedBy: { id: 42, displayName: 'Admin One' },
    },
  ],
};

const renderPage = (props: Partial<UserExportPageProps> = {}, url = '/admin/users/export') => {
  const router = createMemoryRouter(
    [{ path: '/admin/users/export', element: <UserExportPage {...defaults} {...props} /> }],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

const renderWithLoader = async (
  url = '/admin/users/export',
  props: Partial<UserExportPageProps> = {},
) => {
  const loader = vi.fn(() => null);
  const router = createMemoryRouter(
    [
      {
        path: '/admin/users/export',
        loader,
        element: <UserExportPage {...defaults} {...props} />,
      },
    ],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
  await screen.findByRole('heading', { name: 'Export' });
  return { router, loader };
};

const searchOf = (router: ReturnType<typeof renderPage>) =>
  Object.fromEntries(new URLSearchParams(router.state.location.search));

describe('UserExportPage', () => {
  it('shows the count, filters, fields and download', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Export' })).toBeInTheDocument();
    expect(screen.getByText('12 people match')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Profile type' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Badge held' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'profiles.username' })).toBeChecked();
    expect(screen.getByText('Personal data')).toBeInTheDocument();
    expect(screen.getByText('A CSV file with 12 people and 2 fields.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();
  });

  it('counts one person in the singular', () => {
    renderPage({ count: 1 });

    expect(screen.getByText('1 person matches')).toBeInTheDocument();
  });

  it('hides filters the community does not have', () => {
    renderPage({ profileTypes: [{ id: 1, displayName: 'Member' }], badges: [] });

    expect(screen.queryByRole('group', { name: 'Profile type' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Badge held' })).not.toBeInTheDocument();
  });

  it('keeps the chosen fields in the URL', () => {
    const router = renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Select no fields' }));

    expect(router.state.location.search).toBe('?fields=');
    expect(screen.getByText('Choose at least one field to download.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });

  it('reads filters from the URL', () => {
    renderPage({}, '/admin/users/export?type=2&contactable=1');

    expect(screen.getByRole('checkbox', { name: 'Workspace' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Member' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'PRO' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Only people we can contact' })).toBeChecked();
  });

  it('lists past exports with who made them', () => {
    renderPage();

    const row = screen.getByRole('row', { name: /Admin One/ });
    expect(within(row).getByRole('button', { name: 'Admin One' })).toBeInTheDocument();
    expect(within(row).getByText('17 Dec 2026, 10:30')).toBeInTheDocument();
  });

  it('shows past exports from deleted profiles', () => {
    renderPage({ history: [{ ...defaults.history[0], exportedBy: null }] });

    expect(screen.getByText('Deleted profile')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Deleted profile' })).not.toBeInTheDocument();
  });

  it('says when there are no exports yet', () => {
    renderPage({ history: [] });

    expect(screen.getByText('No exports yet. Your downloads will show here.')).toBeInTheDocument();
  });

  it('ticks every profile type and badge by default', () => {
    renderPage();

    for (const name of ['Member', 'Workspace', 'PRO', 'No badge']) {
      expect(screen.getByRole('checkbox', { name })).toBeChecked();
    }
  });

  it('keeps the ticked profile types in the URL', () => {
    const router = renderPage();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Member' }));
    expect(router.state.location.search).toBe('?type=2');

    fireEvent.click(screen.getByRole('checkbox', { name: 'Workspace' }));
    expect(router.state.location.search).toBe('?type=');
    expect(screen.getByRole('checkbox', { name: 'Workspace' })).not.toBeChecked();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Member' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Workspace' }));
    expect(router.state.location.search).toBe('');
  });

  it('keeps impact fields closed until opened', () => {
    const impactField: ExportFieldOption = {
      key: 'impact.2026.plastic',
      group: 'impact',
      description: 'Plastic recycled: their answer for 2026.',
      personal: false,
    };
    renderPage({ fields: [...fields, impactField] });

    expect(screen.getByText('1 of 1 ticked')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'impact.2026.plastic' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show impact fields' }));

    expect(screen.getByRole('checkbox', { name: 'impact.2026.plastic' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Hide impact fields' })).toBeInTheDocument();
  });

  it('keeps every change when options are clicked quickly', () => {
    const router = renderPage();

    act(() => {
      screen.getByRole('checkbox', { name: 'Member' }).click();
      screen.getByRole('checkbox', { name: 'Workspace' }).click();
      screen.getByRole('checkbox', { name: 'profiles.username' }).click();
    });

    const search = new URLSearchParams(router.state.location.search);
    expect(search.getAll('type')).toEqual(['']);
    expect(search.get('fields')).toBe('projects_count');
  });

  it('selects all or no profile types and badges at once', () => {
    const router = renderPage({}, '/admin/users/export?type=2&badge=3');

    fireEvent.click(screen.getByRole('button', { name: 'Select no profile types or badges' }));
    expect(router.state.location.search).toBe('?type=&badge=');
    for (const name of ['Member', 'Workspace', 'PRO', 'No badge']) {
      expect(screen.getByRole('checkbox', { name })).not.toBeChecked();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Select all profile types and badges' }));
    expect(router.state.location.search).toBe('');
    for (const name of ['Member', 'Workspace', 'PRO', 'No badge']) {
      expect(screen.getByRole('checkbox', { name })).toBeChecked();
    }
  });

  it('hides the select buttons when there is nothing to choose', () => {
    renderPage({ profileTypes: [{ id: 1, displayName: 'Member' }], badges: [] });

    expect(
      screen.queryByRole('button', { name: 'Select all profile types and badges' }),
    ).not.toBeInTheDocument();
  });

  it('can leave out people without a badge', () => {
    const router = renderPage();

    fireEvent.click(screen.getByRole('checkbox', { name: 'No badge' }));

    expect(router.state.location.search).toBe('?badge=3');
  });

  it('shows the joined dates from 2010 until today', () => {
    vi.useFakeTimers({ now: new Date('2026-12-17T12:00:00Z'), toFake: ['Date'] });
    renderPage();
    vi.useRealTimers();

    expect(screen.getByLabelText('From')).toHaveValue('2010-01-01');
    expect(screen.getByLabelText('To')).toHaveValue('2026-12-17');
  });

  it('shows the three steps as headings', () => {
    renderPage();

    for (const name of ['1. Who to include', '2. What to include', '3. Download']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('chooses every field and clears the filters for the standard export', () => {
    const router = renderPage({}, '/admin/users/export?type=2&fields=projects_count');

    fireEvent.click(screen.getByRole('button', { name: 'Standard export' }));

    expect(searchOf(router)).toEqual({ fields: 'profiles.username,projects_count' });
  });

  it('removes a field when it is unticked', () => {
    const router = renderPage();

    fireEvent.click(screen.getByRole('checkbox', { name: 'projects_count' }));

    expect(searchOf(router)).toEqual({ fields: 'profiles.username' });
    expect(screen.getByText('A CSV file with 12 people and 1 field.')).toBeInTheDocument();
  });

  it('keeps the last active days in the URL', () => {
    const router = renderPage({}, '/admin/users/export?active=within&days=30');

    const days = screen.getByRole('spinbutton', { name: 'Number of days' });
    expect(days).toHaveValue(30);
    expect(screen.getByRole('combobox', { name: 'Last active' })).toHaveTextContent(
      'Active in the last',
    );

    fireEvent.change(days, { target: { value: '7' } });

    expect(searchOf(router)).toEqual({ active: 'within', days: '7' });
  });

  it('cannot download until the days are filled in', () => {
    renderPage({}, '/admin/users/export?active=within&days=30');
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Number of days' }), {
      target: { value: '' },
    });

    expect(screen.getAllByText('Enter a number of days.')).toHaveLength(2);
    expect(screen.queryByText('12 people match')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });

  it('hides the days box for never active', () => {
    renderPage({}, '/admin/users/export?active=never');

    expect(screen.queryByRole('spinbutton', { name: 'Number of days' })).not.toBeInTheDocument();
  });

  it('keeps the joined dates in the URL', () => {
    const router = renderPage();

    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2024-01-01' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2024-12-31' } });

    expect(searchOf(router)).toEqual({ from: '2024-01-01', to: '2024-12-31' });
  });

  it('cannot download when no one matches', () => {
    renderPage({ count: 0 });

    expect(screen.getByText('No one matches these filters. Try removing one.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });

  describe('download', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    beforeEach(() => {
      vi.clearAllMocks();
      URL.createObjectURL = vi.fn(() => 'blob:export');
      URL.revokeObjectURL = vi.fn();
    });

    afterEach(() => vi.unstubAllGlobals());

    it('downloads the file with its name and refreshes the history', async () => {
      const fetch = vi.fn().mockResolvedValue(
        new Response('csv', {
          headers: { 'Content-Disposition': 'attachment; filename="pp-users-2026-12-17.csv"' },
        }),
      );
      vi.stubGlobal('fetch', fetch);
      const { loader } = await renderWithLoader('/admin/users/export?type=2');

      fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }));

      await waitFor(() => expect(click).toHaveBeenCalled());
      expect(fetch).toHaveBeenCalledWith('/api/admin/users/export?type=2');
      expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe(
        'pp-users-2026-12-17.csv',
      );
      await waitFor(() => expect(loader).toHaveBeenCalledTimes(2));
      expect(mockToast.error).not.toHaveBeenCalled();
    });

    it('says when the download fails', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));
      await renderWithLoader();

      fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }));

      await waitFor(() =>
        expect(mockToast.error).toHaveBeenCalledWith(
          'The export did not download. Please try again.',
        ),
      );
      expect(click).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Download CSV' })).toBeEnabled();
    });
  });

  describe('standard export', () => {
    beforeEach(() => vi.clearAllMocks());

    it('starts with the fields the community saved', () => {
      renderPage({ standardFields: ['projects_count'] });

      expect(screen.getByRole('checkbox', { name: 'projects_count' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'profiles.username' })).not.toBeChecked();
      expect(screen.getByRole('button', { name: 'Save as standard export' })).toBeDisabled();
    });

    it('uses every field when the saved ones no longer exist', () => {
      renderPage({ standardFields: ['impact.2019.gone'] });

      expect(screen.getByRole('checkbox', { name: 'projects_count' })).toBeChecked();
      expect(screen.getByRole('checkbox', { name: 'profiles.username' })).toBeChecked();
    });

    it('saves the chosen fields as the standard export', async () => {
      mockSettings.update.mockResolvedValue(undefined);
      const { loader } = await renderWithLoader('/admin/users/export?fields=projects_count');

      fireEvent.click(screen.getByRole('button', { name: 'Save as standard export' }));

      await waitFor(() =>
        expect(mockToast.success).toHaveBeenCalledWith(
          'Standard export saved. It now has 1 field.',
        ),
      );
      expect(mockSettings.update).toHaveBeenCalledWith({ userExportFields: ['projects_count'] });
      await waitFor(() => expect(loader).toHaveBeenCalledTimes(2));
    });

    it('says when the standard export is not saved', async () => {
      mockSettings.update.mockRejectedValue(new Error('nope'));
      await renderWithLoader('/admin/users/export?fields=projects_count');

      fireEvent.click(screen.getByRole('button', { name: 'Save as standard export' }));

      await waitFor(() =>
        expect(mockToast.error).toHaveBeenCalledWith(
          'The standard export was not saved. Please try again.',
        ),
      );
      expect(screen.getByRole('button', { name: 'Save as standard export' })).toBeEnabled();
    });

    it('cannot save with no fields', () => {
      renderPage({}, '/admin/users/export?fields=');

      expect(screen.getByRole('button', { name: 'Save as standard export' })).toBeDisabled();
    });
  });
});
