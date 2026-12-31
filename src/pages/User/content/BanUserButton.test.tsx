import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UserRole } from 'oa-shared';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BanUserButton } from './BanUserButton';

const mockUseProfileStore = vi.hoisted(() => vi.fn());
const mockUseToast = vi.hoisted(() => vi.fn());
const mockNavigate = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: mockUseProfileStore,
  ProfileStoreProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('src/common/Toast', () => ({
  useToast: mockUseToast,
}));

vi.mock('react-router', () => ({
  useNavigate: () => mockNavigate,
}));

global.fetch = vi.fn();

describe('BanUserButton', () => {
  const mockToast = {
    promise: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    mockUseToast.mockReturnValue(mockToast);
    mockNavigate.mockClear();
    (global.fetch as any).mockClear();
  });

  it('should show disabled button with tooltip when viewing own profile', async () => {
    const user = userEvent.setup();
    const currentUser = FactoryUser({
      username: 'testuser',
      roles: [UserRole.ADMIN],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    render(<BanUserButton profile={currentUser as any} />);
    const button = screen.getByTestId('BanUserButton');
    expect(button).toHaveAttribute('aria-disabled', 'true');

    await user.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent("You can't ban your own profile");

    await user.click(button);
    expect(screen.queryByText('Ban this user?')).not.toBeInTheDocument();
  });

  it('should not render when user lacks permission', () => {
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [], // No admin/moderator role
    });

    const targetUser = FactoryUser({
      username: 'targetuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(false),
    });

    const { container } = render(<BanUserButton profile={targetUser as any} />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([
    { role: UserRole.ADMIN, roleName: 'ADMIN' },
    { role: UserRole.MODERATOR, roleName: 'MODERATOR' },
    { role: UserRole.EDITOR, roleName: 'EDITOR' },
    { role: UserRole.RESEARCH_CREATOR, roleName: 'RESEARCH_CREATOR' },
  ])('should show disabled button with tooltip when target has $roleName role', ({ role }) => {
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      username: 'protecteduser',
      roles: [role],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    render(<BanUserButton profile={targetUser as any} />);
    const button = screen.getByTestId('BanUserButton');
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('aria-disabled', 'true');
  });

  it('should render button when admin views regular user', () => {
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      id: 123,
      username: 'regularuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    render(<BanUserButton profile={targetUser as any} />);
    expect(screen.getByTestId('BanUserButton')).toBeInTheDocument();
  });

  it('should open modal when button is clicked', async () => {
    const user = userEvent.setup();
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      id: 123,
      username: 'regularuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    render(<BanUserButton profile={targetUser as any} />);
    
    const banButton = screen.getByTestId('BanUserButton');
    await user.click(banButton);

    await waitFor(() => {
      expect(screen.getByTestId('Confirm.modal: Modal')).toBeInTheDocument();
      expect(screen.getByText('Ban this user?')).toBeInTheDocument();
      expect(
        screen.getByText("They'll be locked out of every community, not just this one."),
      ).toBeInTheDocument();
    });
  });

  it('should disable confirm button until checkbox is checked', async () => {
    const user = userEvent.setup();
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      id: 123,
      username: 'regularuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    render(<BanUserButton profile={targetUser as any} />);
    
    await user.click(screen.getByTestId('BanUserButton'));

    await waitFor(() => {
      const confirmButton = screen.getByTestId('Confirm.modal: Confirm');
      expect(confirmButton).toBeDisabled();
    });

    const checkbox = screen.getByTestId('Confirm.modal: Checkbox');
    await user.click(checkbox);

    await waitFor(() => {
      const confirmButton = screen.getByTestId('Confirm.modal: Confirm');
      expect(confirmButton).not.toBeDisabled();
    });
  });

  it('should call API and navigate on successful ban', async () => {
    const user = userEvent.setup();
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      id: 123,
      username: 'regularuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    render(<BanUserButton profile={targetUser as any} />);
    
    await user.click(screen.getByTestId('BanUserButton'));
    await user.click(screen.getByTestId('Confirm.modal: Checkbox'));
    await user.click(screen.getByTestId('Confirm.modal: Confirm'));

    await waitFor(() => {
      expect(mockToast.promise).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/profile/123/ban',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    });
  });

  it('should only delete the content left checked', async () => {
    const user = userEvent.setup();
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      id: 123,
      username: 'regularuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    render(<BanUserButton profile={targetUser as any} />);

    await user.click(screen.getByTestId('BanUserButton'));
    await user.click(screen.getByRole('checkbox', { name: 'Comments' }));
    await user.click(screen.getByRole('checkbox', { name: 'Profile' }));
    await user.click(screen.getByTestId('Confirm.modal: Checkbox'));
    await user.click(screen.getByTestId('Confirm.modal: Confirm'));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/profile/123/ban',
        expect.objectContaining({
          body: JSON.stringify({ toDelete: ['projects', 'questions', 'research', 'news'] }),
        }),
      );
    });
  });

  it.each([
    { name: 'goes home after deleting the profile', onBanned: undefined, navigations: 1 },
    { name: 'stays on the page when onBanned is set', onBanned: vi.fn(), navigations: 0 },
  ])('$name', async ({ onBanned, navigations }) => {
    const user = userEvent.setup();
    mockUseProfileStore.mockReturnValue({
      profile: FactoryUser({ roles: [UserRole.ADMIN] }),
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });
    (global.fetch as any).mockResolvedValueOnce({ ok: true, json: async () => ({}) });

    render(<BanUserButton profile={FactoryUser({ roles: [] }) as any} onBanned={onBanned} />);
    await user.click(screen.getByTestId('BanUserButton'));
    await user.click(screen.getByTestId('Confirm.modal: Checkbox'));
    await user.click(screen.getByTestId('Confirm.modal: Confirm'));
    mockToast.promise.mock.calls[0][1].success();

    expect(mockNavigate).toHaveBeenCalledTimes(navigations);
    expect(onBanned?.mock.calls ?? []).toHaveLength(onBanned ? 1 : 0);
  });

  it('should close modal when cancel is clicked', async () => {
    const user = userEvent.setup();
    const currentUser = FactoryUser({
      username: 'admin',
      roles: [UserRole.ADMIN],
    });

    const targetUser = FactoryUser({
      id: 123,
      username: 'regularuser',
      roles: [],
    });

    mockUseProfileStore.mockReturnValue({
      profile: currentUser,
      isUserAuthorized: vi.fn().mockReturnValue(true),
    });

    render(<BanUserButton profile={targetUser as any} />);
    
    await user.click(screen.getByTestId('BanUserButton'));

    await waitFor(() => {
      expect(screen.getByTestId('Confirm.modal: Modal')).toBeInTheDocument();
    });

    await user.click(screen.getByTestId('Confirm.modal: Cancel'));

    await waitFor(() => {
      expect(screen.queryByTestId('Confirm.modal: Modal')).not.toBeInTheDocument();
    });
  });
});
