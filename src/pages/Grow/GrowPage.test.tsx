import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buttons, card, postcards } from './labels';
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

const stampsIn = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('[data-cy=stamps] > *'));

const droppingIn = (container: HTMLElement) =>
  stampsIn(container).map((stamp) => stamp.classList.contains('motion-safe:animate-in'));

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

  it('shows no stamps or words before the first share', () => {
    const { container } = renderPage(0, 0);

    expect(stampsIn(container)).toHaveLength(0);
    expect(screen.queryByText(/sent/)).not.toBeInTheDocument();
    expect(shareIconIn(container)).toBeTruthy();
  });

  it.each([
    [1, 0, 1, '1 postcard sent. The post is on its way.'],
    [1, 1, 1, '1 postcard sent, opened once.'],
    [3, 2, 3, '3 postcards sent, opened 2 times.'],
    [5, 12, 5, '5 postcards sent, opened 12 times.'],
    [128, 1024, 5, '128 postcards sent, opened 1,024 times.'],
  ])('shows %i shares and %i opens as %i stamps', (shares, visits, stamps, text) => {
    const { container } = renderPage(shares, visits);

    expect(stampsIn(container)).toHaveLength(stamps);
    expect(postcards.summary(shares, visits)).toBe(text);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(shareIconIn(container)).toBeFalsy();
  });

  it('hides the stamps from screen readers and reads out the words', () => {
    const { container } = renderPage(3, 2);

    expect(container.querySelector('[data-cy=stamps]')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText(postcards.summary(3, 2))).toHaveAttribute('aria-live', 'polite');
  });

  it('drops in only the new stamp', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    const { container } = renderPage(2, 0);
    expect(droppingIn(container)).toEqual([false, false]);

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));
    await screen.findByText(postcards.summary(3, 0));

    expect(droppingIn(container)).toEqual([false, false, true]);
  });

  it('adds a share to the count once it is recorded', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    renderPage(0, 0);

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(await screen.findByText(postcards.summary(1, 0))).toBeInTheDocument();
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
