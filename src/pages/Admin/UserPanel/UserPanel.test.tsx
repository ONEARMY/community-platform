import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AdminProfileDetails, AdminProfileNotification, Profile } from 'oa-shared';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { MemberName } from 'src/pages/Admin/MemberName';
import { adminProfileService } from 'src/services/adminProfileService';
import { FactoryAdminOverview } from 'src/test/factories/adminOverview';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserPanelProvider } from './UserPanelProvider';

const { toast } = vi.hoisted(() => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    promise: vi.fn((promise, { success }) => promise.then(success)),
  },
}));

vi.mock('src/common/Toast', () => ({ useToast: () => toast }));
vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({ profile: { id: 1 }, isUserAuthorized: () => true }),
}));

const member = { ...FactoryUser().type!, id: 1, displayName: 'Member', isSpace: false };

const profile = FactoryUser({
  id: 7,
  displayName: 'Maker One',
  username: 'maker',
  roles: ['editor'],
  badges: [],
  type: member,
}) as Profile;

const details = (overloads: Partial<AdminProfileDetails['overview']> = {}) => ({
  profile,
  signupSource: 'sign_up',
  badgeOptions: [],
  profileTypes: [{ id: 1, displayName: 'Member', isSpace: false }],
  overview: FactoryAdminOverview(overloads),
});

const renderName = () => {
  const router = createMemoryRouter([
    {
      path: '*',
      element: (
        <UserPanelProvider>
          <MemberName id={7} name="Maker One" />
          <MemberName id={null} name="Gone" />
        </UserPanelProvider>
      ),
    },
  ]);
  render(<RouterProvider router={router} />);

  return { router, user: userEvent.setup() };
};

const openPanel = async () => {
  const view = renderName();
  await view.user.click(screen.getByRole('button', { name: 'Maker One' }));
  await screen.findByRole('tab', { name: 'Overview' });

  return view;
};

describe('UserPanel', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    toast.promise.mockImplementation((promise, { success }) => promise.then(success));
    vi.spyOn(adminProfileService, 'get').mockResolvedValue(details());
  });

  it('opens in view mode with the overview', async () => {
    await openPanel();

    expect(screen.getByRole('dialog', { name: 'Maker One' })).toBeInTheDocument();
    expect(screen.getByText('maker@example.com')).toBeInTheDocument();
    expect(screen.getByText('No membership.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Space' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See live profile' })).toHaveAttribute(
      'href',
      '/u/maker',
    );
    expect(screen.getByRole('link', { name: 'Audit log' })).toHaveAttribute(
      'href',
      '/admin/audit-log?profile=7',
    );
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it('leaves a name without an id as plain text', () => {
    renderName();

    expect(screen.queryByRole('button', { name: 'Gone' })).not.toBeInTheDocument();
    expect(screen.getByText('Gone')).toBeInTheDocument();
  });

  it('opens and closes with the keyboard', async () => {
    const { user } = renderName();

    await user.tab();
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes when going to another page', async () => {
    const { router } = await openPanel();

    await router.navigate('/admin/news');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('returns to view mode after saving', async () => {
    const update = vi.spyOn(adminProfileService, 'update').mockResolvedValue();
    const { user } = await openPanel();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.getByLabelText('Display name')).toHaveFocus();
    await user.keyboard(' Two');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('tab', { name: 'Overview' })).toBeInTheDocument();
    expect(update).toHaveBeenCalledExactlyOnceWith(7, { displayName: 'Maker One Two' });
    expect(adminProfileService.get).toHaveBeenCalledTimes(2);
  });

  it('returns to view mode on cancel', async () => {
    const { user } = await openPanel();

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument();
  });

  it('shows a membership', async () => {
    vi.mocked(adminProfileService.get).mockResolvedValue(
      details({ membership: 'paused', stripeUrl: 'https://dashboard.stripe.com/customers/cus_1' }),
    );
    await openPanel();

    expect(screen.getByText('Paused')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open in Stripe' })).toHaveAttribute(
      'href',
      'https://dashboard.stripe.com/customers/cus_1',
    );
  });

  it('lists news notifications first, then any type', async () => {
    const notification: AdminProfileNotification = {
      id: 1,
      createdAt: '2026-12-01T10:00:00Z',
      actionType: 'newNews',
      title: 'Big update',
      isRead: false,
      isDeleted: false,
      link: '/redirect?id=3&ct=news',
    };
    const getNotifications = vi
      .spyOn(adminProfileService, 'getNotifications')
      .mockResolvedValue({
        notifications: [
          notification,
          { ...notification, id: 2, title: 'Old post', isDeleted: true, link: null },
        ],
        totalPages: 1,
      });
    const { user } = await openPanel();

    await user.click(screen.getByRole('tab', { name: 'Notifications' }));

    expect(await screen.findByRole('link', { name: 'Big update' })).toHaveAttribute(
      'href',
      '/redirect?id=3&ct=news',
    );
    expect(screen.getByText('Old post (deleted)')).toBeInTheDocument();
    expect(getNotifications).toHaveBeenLastCalledWith(7, 'newNews', 1);

    await user.click(screen.getByRole('combobox', { name: 'Show' }));
    await user.click(await screen.findByRole('option', { name: 'All types' }));
    await waitFor(() => expect(getNotifications).toHaveBeenLastCalledWith(7, null, 1));
  });

  it('lists activity by type with totals', async () => {
    const getActivity = vi.spyOn(adminProfileService, 'getActivity').mockResolvedValue({
      counts: { comments: 1, questions: 0, projects: 2, research: 0, remakes: 0, news: 0 },
      totals: { messages: 4, useful: 0, following: 0, downloads: 0 },
      type: 'comments',
      items: [
        {
          id: 3,
          title: 'Nice build',
          context: 'On the project "Bench"',
          createdAt: '2026-12-01T10:00:00Z',
          link: null,
          isDraft: false,
          deleted: true,
        },
      ],
      totalPages: 1,
    });
    const { user } = await openPanel();

    expect(getActivity).not.toHaveBeenCalled();
    await user.click(screen.getByRole('tab', { name: 'Activity' }));

    expect(await screen.findByText('Nice build')).toBeInTheDocument();
    expect(screen.getByText('Deleted')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Nice build' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Questions/ })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Also' })).toHaveTextContent('Messages sent4');
    await user.click(screen.getByRole('button', { name: 'Projects 2' }));
    await waitFor(() => expect(getActivity).toHaveBeenLastCalledWith(7, 'projects', 1));
  });

  it('says when someone has not posted', async () => {
    vi.spyOn(adminProfileService, 'getActivity').mockResolvedValue({
      counts: { comments: 0, questions: 0, projects: 0, research: 0, remakes: 0, news: 0 },
      totals: { messages: 0, useful: 0, following: 0, downloads: 0 },
      type: null,
      items: [],
      totalPages: 1,
    });
    const { user } = await openPanel();

    await user.click(screen.getByRole('tab', { name: 'Activity' }));

    expect(await screen.findByText('Nothing posted yet.')).toBeInTheDocument();
  });
});
