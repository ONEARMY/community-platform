import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { FollowButton, type FollowButtonProps } from './follow-button';

function LocationDisplay() {
  const { pathname, search } = useLocation();
  return (
    <output>
      {pathname}
      {search}
    </output>
  );
}

function setup(props: Partial<FollowButtonProps> = {}) {
  const onFollowClick = vi.fn();
  render(
    <MemoryRouter initialEntries={['/research/a-research?tab=updates']}>
      <FollowButton isLoggedIn onFollowClick={onFollowClick} {...props} />
      <LocationDisplay />
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), onFollowClick };
}

describe('FollowButton', () => {
  it('calls onFollowClick when signed in', async () => {
    const { user, onFollowClick } = setup();
    const button = screen.getByRole('button', { name: 'Follow' });
    expect(button).toHaveAttribute('data-cy', 'follow-button');
    expect(button).toHaveAttribute('data-testid', 'follow-button');
    await user.click(button);
    expect(onFollowClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('/research/a-research?tab=updates');
  });

  it('redirects signed-out users with the encoded pathname without following', async () => {
    const { user, onFollowClick } = setup({ isLoggedIn: false });
    const button = screen.getByRole('button', { name: 'Follow' });
    expect(button).toHaveAttribute('data-cy', 'follow-redirect');
    expect(button).toHaveAttribute('data-testid', 'follow-redirect');
    await user.click(button);
    expect(screen.getByRole('status')).toHaveTextContent(
      '/sign-in?returnUrl=%2Fresearch%2Fa-research',
    );
    expect(onFollowClick).not.toHaveBeenCalled();
  });

  it.each([
    [false, 'Follow', true],
    [true, 'Following', false],
  ])(
    'shows the default label and icon when isFollowing is %s',
    (isFollowing, label, isGrayscale) => {
      setup({ isFollowing });
      const icon = screen.getByRole('button', { name: label }).querySelector('svg');
      expect(icon?.classList.contains('grayscale')).toBe(isGrayscale);
    },
  );

  it.each([
    [false, 'Follow comments'],
    [true, 'Following comments'],
  ])('uses custom labels when isFollowing is %s', (isFollowing, label) => {
    setup({
      isFollowing,
      labelFollow: 'Follow comments',
      labelUnfollow: 'Following comments',
    });
    expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
  });

  it.each([
    [false, 'Follow to be notified'],
    [true, 'Unfollow to stop being notified'],
  ])('shows the tooltip for the current state when isFollowing is %s', async (isFollowing, text) => {
    const { user } = setup({
      isFollowing,
      tooltipFollow: 'Follow to be notified',
      tooltipUnfollow: 'Unfollow to stop being notified',
    });
    await user.tab();
    expect(await screen.findByText(text)).toBeVisible();
  });

  it('renders no tooltip without tooltip text', async () => {
    const { user } = setup();
    await user.tab();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it.each(['{Enter}', ' '])('supports keyboard activation with %s', async (key) => {
    const { user, onFollowClick } = setup();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Follow' })).toHaveFocus();
    await user.keyboard(key);
    expect(onFollowClick).toHaveBeenCalledTimes(1);
  });
});
