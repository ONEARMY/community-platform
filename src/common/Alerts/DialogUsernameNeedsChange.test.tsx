import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DialogUsernameNeedsChange } from './DialogUsernameNeedsChange';

const mockUseProfileStore = vi.hoisted(() => vi.fn());
const mockUpdateUsername = vi.hoisted(() => vi.fn());

vi.mock('src/stores/Profile/profile.store', () => ({ useProfileStore: mockUseProfileStore }));
vi.mock('src/services/profileService', () => ({
  profileService: { updateUsername: mockUpdateUsername },
}));
vi.mock('src/common/Toast/useToast', () => ({ useToast: () => ({ success: vi.fn() }) }));

const setup = (usernameNeedsChange: boolean) => {
  const update = vi.fn();
  mockUseProfileStore.mockReturnValue({
    profile: { username: 'jo_123', usernameNeedsChange },
    update,
  });
  render(<DialogUsernameNeedsChange />);
  return { update };
};

const submit = (value: string) => {
  fireEvent.change(screen.getByLabelText('Username'), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Save username' }));
};

describe('DialogUsernameNeedsChange', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows nothing when the username is fine', () => {
    setup(false);

    expect(screen.queryByText('Choose a new username')).not.toBeInTheDocument();
  });

  it('asks for a new username when it clashed with another site', () => {
    setup(true);

    expect(screen.getByText('Choose a new username')).toBeInTheDocument();
    expect(screen.getByText('jo_123')).toBeInTheDocument();
  });

  it('saves the new username and updates the profile', async () => {
    const saved = { username: 'jo', usernameNeedsChange: false };
    mockUpdateUsername.mockResolvedValue(saved);
    const { update } = setup(true);

    submit('jo');

    await waitFor(() => expect(update).toHaveBeenCalledWith(saved));
    expect(mockUpdateUsername).toHaveBeenCalledWith('jo');
  });

  it('shows the error when the username is taken', async () => {
    mockUpdateUsername.mockRejectedValue(new Error('Username is already taken'));
    setup(true);

    submit('jo');

    expect(await screen.findByText('Username is already taken')).toBeInTheDocument();
  });

  it('does not send an empty username', () => {
    setup(true);

    submit(' ');

    expect(screen.getByText('This field is required')).toBeInTheDocument();
    expect(mockUpdateUsername).not.toHaveBeenCalled();
  });
});
