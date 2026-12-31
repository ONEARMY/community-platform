import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Profile } from 'oa-shared';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AdminProfileError, adminProfileService } from 'src/services/adminProfileService';
import { profileService } from 'src/services/profileService';
import { FactoryAdminOverview } from 'src/test/factories/adminOverview';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditProfilePanel } from './EditProfilePanel';

const ADMIN_ID = 1;

const { toast } = vi.hoisted(() => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    promise: vi.fn((promise, { success }) => promise.then(success)),
  },
}));

vi.mock('src/common/Toast', () => ({ useToast: () => toast }));
vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({ profile: { id: ADMIN_ID, roles: ['admin'] }, isUserAuthorized: () => true }),
}));

const profileTypes = [
  { id: 1, displayName: 'Member', isSpace: false },
  { id: 2, displayName: 'Workspace', isSpace: true },
];

const member = { ...FactoryUser().type!, id: 1, isSpace: false };
const workspace = { ...member, id: 2, isSpace: true };

const badgeOptions = [
  { id: 1, displayName: 'PRO', isSetByStripe: true },
  { id: 2, displayName: 'Expert', isSetByStripe: false },
];

const renderPanel = async (overloads: Partial<Profile> = {}) => {
  const profile = FactoryUser({
    id: 7,
    displayName: 'Maker One',
    username: 'maker',
    roles: [],
    badges: [],
    type: member,
    ...overloads,
  }) as Profile;
  const onClose = vi.fn();
  const onChanged = vi.fn();
  const onBanned = vi.fn();

  const details = {
    profile,
    signupSource: 'sign_up',
    badgeOptions,
    profileTypes,
    overview: FactoryAdminOverview({ email: 'maker@example.com' }),
  };
  const update = vi.spyOn(adminProfileService, 'update').mockResolvedValue();
  const router = createMemoryRouter([
    {
      path: '/',
      element: (
        <EditProfilePanel
          details={details}
          name="Maker One"
          onClose={onClose}
          onChanged={onChanged}
          onBanned={onBanned}
        />
      ),
    },
  ]);
  render(<RouterProvider router={router} />);
  await screen.findByRole('tab', { name: 'Profile' });

  return { user: userEvent.setup(), update, onClose, onChanged, onBanned };
};

describe('EditProfilePanel', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    toast.promise.mockImplementation((promise, { success }) => promise.then(success));
  });

  it('shows what can only be read', async () => {
    await renderPanel();

    expect(screen.getByText('maker@example.com')).toBeInTheDocument();
    expect(screen.getByText('Sign-up page')).toBeInTheDocument();
  });

  it('saves only what changed', async () => {
    const { user, update, onChanged } = await renderPanel();

    await user.clear(screen.getByLabelText('Display name'));
    await user.type(screen.getByLabelText('Display name'), 'Maker Two');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(update).toHaveBeenCalledExactlyOnceWith(7, { displayName: 'Maker Two' });
  });

  it('closes without saving when nothing changed', async () => {
    const { user, update, onClose } = await renderPanel();

    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(update).not.toHaveBeenCalled();
  });

  it('goes back to the Profile tab to show a taken username', async () => {
    const { user, update, onChanged } = await renderPanel();
    update.mockRejectedValue(new AdminProfileError('Username is already taken', 'username'));

    await user.type(screen.getByLabelText('Username'), '2');
    await user.click(screen.getByRole('tab', { name: 'Access' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Username is already taken')).toBeVisible();
    expect(screen.getByLabelText('Username')).toBeInvalid();
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('does not save without a display name', async () => {
    const { user, update } = await renderPanel();

    await user.clear(screen.getByLabelText('Display name'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Display name is required')).toBeVisible();
    expect(update).not.toHaveBeenCalled();
  });

  it('only shows the Space tab for spaces', async () => {
    await renderPanel();

    expect(screen.queryByRole('tab', { name: 'Space' })).not.toBeInTheDocument();
  });

  it('shows the moderation status and feedback of a space', async () => {
    const { user } = await renderPanel({
      type: workspace,
      moderation: 'improvements-needed',
      moderationFeedback: 'Add a photo',
    });

    await user.click(screen.getByRole('tab', { name: 'Space' }));

    expect(screen.getByText('Improvements needed')).toBeVisible();
    expect(screen.getByText('Add a photo')).toBeVisible();
  });

  it('locks badges that Stripe sets', async () => {
    const { user, update } = await renderPanel({
      badges: [
        { id: 1, name: 'pro', displayName: 'PRO', imageUrl: '' },
        { id: 2, name: 'expert', displayName: 'Expert', imageUrl: '' },
      ],
    });

    expect(screen.getByText('PRO (set by Stripe)')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove PRO' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Expert' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(update).toHaveBeenCalledWith(7, { badgeIds: [1] }));
  });

  it('asks before changing roles', async () => {
    const { user, update } = await renderPanel({ roles: ['editor'] });

    await user.click(screen.getByRole('tab', { name: 'Access' }));
    await user.click(screen.getByRole('checkbox', { name: 'Moderator' }));
    await user.click(screen.getByRole('checkbox', { name: 'Editor' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const dialog = await screen.findByRole('alertdialog', { name: "Change Maker One's roles?" });
    expect(dialog).toHaveTextContent('Adding: Moderator');
    expect(dialog).toHaveTextContent('Removing: Editor');

    await user.click(screen.getByTestId('Confirm.modal: Cancel'));
    expect(update).not.toHaveBeenCalled();

    await user.click(await screen.findByRole('button', { name: 'Save' }));
    await user.click(await screen.findByTestId('Confirm.modal: Confirm'));
    await waitFor(() => expect(update).toHaveBeenCalledWith(7, { roles: ['moderator'] }));
  });

  it('warns admins before they remove their own access', async () => {
    const { user } = await renderPanel({ id: ADMIN_ID, roles: ['admin'] });

    await user.click(screen.getByRole('tab', { name: 'Access' }));
    await user.click(screen.getByRole('checkbox', { name: 'Admin' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByText("This is your own profile. You'll lose access to this admin area."),
    ).toBeInTheDocument();
  });

  it('stays in the admin area after a ban', async () => {
    const ban = vi.spyOn(profileService, 'ban').mockResolvedValue(undefined as never);
    const { user, onBanned } = await renderPanel();

    await user.click(screen.getByRole('tab', { name: 'Access' }));
    await user.click(screen.getByRole('button', { name: 'Ban user' }));
    await user.click(await screen.findByTestId('Confirm.modal: Checkbox'));
    await user.click(screen.getByTestId('Confirm.modal: Confirm'));

    await waitFor(() => expect(onBanned).toHaveBeenCalled());
    expect(ban).toHaveBeenCalledWith(7, expect.any(Array));
  });

  it.each([
    ['your own profile', { id: ADMIN_ID }],
    ['someone with a protected role', { roles: ['moderator'] }],
  ])('does not let you ban %s', async (_, overloads) => {
    const { user } = await renderPanel(overloads);

    await user.click(screen.getByRole('tab', { name: 'Access' }));

    expect(screen.getByRole('button', { name: 'Ban user' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
