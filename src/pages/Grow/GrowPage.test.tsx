import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buttons, card, stats } from './labels';
import { GrowPage } from './GrowPage';

const mocks = vi.hoisted(() => ({ recordShare: vi.fn() }));

vi.mock('@/utils/fireConfetti', () => ({ fireConfetti: vi.fn() }));

vi.mock('src/common/Toast/useToast', () => ({ useToast: () => ({ error: vi.fn() }) }));

vi.mock('src/services/shareService', () => ({
  shareService: { recordShare: mocks.recordShare },
}));

const renderPage = (shares: number, visits: number, isTracked = true) =>
  render(
    <GrowPage
      link="https://community.example.com/?ref=DAVE-X4K2"
      message="Hi"
      photos={[]}
      shares={shares}
      visits={visits}
      isTracked={isTracked}
    />,
  );

describe('GrowPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.recordShare.mockResolvedValue(true);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
  });

  it('shows no counts before the first share', () => {
    renderPage(0, 0);

    expect(screen.queryByText(stats.shares(1))).not.toBeInTheDocument();
  });

  it('shows how often the member has shared and how often their link was opened', () => {
    renderPage(3, 1);

    expect(screen.getByText(`${stats.shares(3)} ${stats.visits(1)}`)).toBeInTheDocument();
  });

  it('adds a share to the count once it is recorded', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    renderPage(0, 0);

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(await screen.findByText(stats.shares(1))).toBeInTheDocument();
  });

  it('only tells members they have their own link', () => {
    const { unmount } = renderPage(0, 0);
    expect(screen.getByText(card.sharingNote)).toBeInTheDocument();
    unmount();

    renderPage(0, 0, false);
    expect(screen.getByText(card.signedOutSharingNote)).toBeInTheDocument();
    expect(screen.queryByText(card.sharingNote)).not.toBeInTheDocument();
  });

  it('does not record shares for signed-out visitors', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    renderPage(0, 0, false);

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(await screen.findByRole('button', { name: buttons.linkCopied })).toBeInTheDocument();
    expect(mocks.recordShare).not.toHaveBeenCalled();
  });
});
