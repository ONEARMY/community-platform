import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buttons, card, linkOpens } from './labels';
import { GrowPage } from './GrowPage';

const mocks = vi.hoisted(() => ({ recordShare: vi.fn() }));

vi.mock('@/utils/fireConfetti', () => ({ fireConfetti: vi.fn() }));

vi.mock('src/common/Toast/useToast', () => ({ useToast: () => ({ error: vi.fn() }) }));

vi.mock('src/services/shareService', () => ({
  shareService: { recordShare: mocks.recordShare },
}));

const renderPage = (visits: number, isTracked = true) =>
  render(
    <GrowPage
      link="https://community.example.com/?ref=DAVE-X4K2"
      message="Hi"
      photos={[]}
      visits={visits}
      isTracked={isTracked}
    />,
  );

const stampsIn = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-cy=stamps] > *'));

const shareIconIn = (container: HTMLElement) =>
  container.querySelector('#grow-invite-heading')?.parentElement?.querySelector('svg');

describe('GrowPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.recordShare.mockResolvedValue(true);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
  });

  it('shows no stamps or words before the link is opened', () => {
    const { container } = renderPage(0);

    expect(stampsIn(container)).toHaveLength(0);
    expect(screen.queryByText(/opened/)).not.toBeInTheDocument();
    expect(shareIconIn(container)).toBeTruthy();
  });

  it.each([
    [1, 1, 'Your link has been opened once.'],
    [2, 2, 'Your link has been opened 2 times.'],
    [5, 5, 'Your link has been opened 5 times.'],
    [1024, 5, 'Your link has been opened 1,024 times.'],
  ])('shows %i opens as %i stamps', (visits, stamps, text) => {
    const { container } = renderPage(visits);

    expect(stampsIn(container)).toHaveLength(stamps);
    expect(linkOpens.summary(visits)).toBe(text);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(shareIconIn(container)).toBeFalsy();
  });

  it('hides the stamps from screen readers', () => {
    const { container } = renderPage(3);

    expect(container.querySelector('[data-cy=stamps]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('records a share without showing members a count', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    const { container } = renderPage(0);

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(await screen.findByRole('button', { name: buttons.linkCopied })).toBeInTheDocument();
    expect(mocks.recordShare).toHaveBeenCalledWith('copy_link');
    expect(stampsIn(container)).toHaveLength(0);
  });

  it('only tells members they have their own link', () => {
    const { unmount } = renderPage(0);
    expect(screen.getByText(card.sharingNote)).toBeInTheDocument();
    unmount();

    renderPage(0, false);
    expect(screen.getByText(card.signedOutSharingNote)).toBeInTheDocument();
    expect(screen.queryByText(card.sharingNote)).not.toBeInTheDocument();
  });

  it('does not record shares for signed-out visitors', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    renderPage(0, false);

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(await screen.findByRole('button', { name: buttons.linkCopied })).toBeInTheDocument();
    expect(mocks.recordShare).not.toHaveBeenCalled();
  });
});
