import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Ambassador } from './AmbassadorPass';
import { GrowPage } from './GrowPage';
import { buttons, card, hero, linkOpens, results } from './labels';

const mocks = vi.hoisted(() => ({ recordShare: vi.fn() }));

vi.mock('@/utils/fireConfetti', () => ({ fireConfetti: vi.fn() }));

vi.mock('src/common/Toast/useToast', () => ({ useToast: () => ({ error: vi.fn() }) }));

vi.mock('src/services/shareService', () => ({
  shareService: { recordShare: mocks.recordShare },
}));

const renderPage = (visits: number, isTracked = true, ambassador: Ambassador | null = null, showPass = !!ambassador) =>
  render(
    <MemoryRouter>
      <GrowPage
        link="https://community.example.com/?ref=DAVE-X4K2"
        message="Hi"
        photos={[]}
        visits={visits}
        isTracked={isTracked}
        ambassador={ambassador}
        showPass={showPass}
      />
    </MemoryRouter>,
  );

const ambassador = { name: 'Dave', code: 'DAVE-X4K2', members: 0, points: 0 };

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
    [1024, 5, 'Your link has been opened 1K times.'],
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

  it('leaves the results out for everyone else', () => {
    renderPage(2);

    expect(screen.queryByText(results.pass)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: buttons.results })).not.toBeInTheDocument();
    expect(screen.getByText(hero.intro)).toBeInTheDocument();
  });

  it('shows ambassadors what happens next before anyone opens their link', () => {
    renderPage(0, true, ambassador);

    expect(screen.getByRole('heading', { name: results.emptyHeading })).toBeInTheDocument();
    expect(screen.getByText(results.openedEmpty)).toBeInTheDocument();
    expect(screen.getByText(results.membersEmpty)).toBeInTheDocument();
    expect(screen.getByText(results.pointsEmpty)).toBeInTheDocument();
    expect(screen.getByText(results.emptyNote)).toBeInTheDocument();
  });

  it('offers logged-out visitors a pass with the code hidden', () => {
    renderPage(0, false, null, true);

    expect(screen.getByText(results.unclaimed)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: buttons.logIn })).toHaveAttribute(
      'href',
      '/sign-in?returnUrl=%2Fgrow%23results',
    );
    expect(screen.getByRole('link', { name: buttons.becomeAmbassador })).toHaveAttribute(
      'href',
      '#results',
    );
    expect(screen.getByText(results.openedEmpty)).toBeInTheDocument();
    expect(screen.queryByText(results.emptyNote)).not.toBeInTheDocument();
    expect(screen.queryByText(/They can enter/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Settings › Account' })).not.toBeInTheDocument();
  });

  it('counts opens on the pass instead of showing stamps', () => {
    const { container } = renderPage(5, true, ambassador);

    expect(stampsIn(container)).toHaveLength(0);
    expect(screen.getByRole('heading', { name: results.heading })).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText(results.opened(5))).toBeInTheDocument();
    expect(screen.getByText(results.membersEmpty)).toBeInTheDocument();
    expect(screen.getByText(results.openedNote)).toBeInTheDocument();
  });

  it('shows ambassadors their name, code, members and points', () => {
    renderPage(24, true, { ...ambassador, members: 3, points: 14 });

    expect(screen.getByText('Dave')).toBeInTheDocument();
    expect(screen.getByText('DAVE-X4K2')).toBeInTheDocument();
    expect(screen.getByText(results.members(3))).toBeInTheDocument();
    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText(results.note)).toBeInTheDocument();
  });

  it('links ambassadors to the checkout with their code filled in', () => {
    renderPage(0, true, ambassador);

    expect(screen.getByRole('link', { name: 'checkout' })).toHaveAttribute(
      'href',
      '/support?ref=DAVE-X4K2',
    );
  });

  it.each([
    [buttons.invite, 'invite', false, 'smooth'],
    [buttons.results, 'results', false, 'smooth'],
    [buttons.results, 'results', true, 'auto'],
  ])('scrolls from %s to #%s (reduced motion: %s)', async (name, id, matches, behavior) => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches }));
    renderPage(0, true, ambassador);

    await user.click(screen.getByRole('link', { name }));

    expect(scrollIntoView.mock.contexts[0]).toHaveAttribute('id', id);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior, block: 'start' });
    expect(document.activeElement).toHaveAttribute('id', id);
    vi.unstubAllGlobals();
  });
});
