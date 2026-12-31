import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MembershipCard } from './MembershipCard';

const mockService = vi.hoisted(() => ({
  pauseMembership: vi.fn(),
  resumeMembership: vi.fn(),
  createPortalSession: vi.fn(),
}));

vi.mock('src/services/stripeService', () => ({ stripeService: mockService }));

const PAUSE_DATE = 1790000000;

const subscription = (overrides = {}) => ({
  status: 'active',
  cancelAtPeriodEnd: false,
  cancelAt: null,
  pausedAt: null,
  pauseScheduledAt: null,
  ...overrides,
});

const renderCard = (sub = subscription(), onChange = vi.fn().mockResolvedValue(undefined)) => {
  render(
    <ThemeProvider theme={theme}>
      <MembershipCard subscription={sub} tier={{ displayName: 'Boost' }} onChange={onChange} />
    </ThemeProvider>,
  );
  return onChange;
};

describe('MembershipCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows pause and manage buttons when active', () => {
    renderCard();

    expect(screen.getByText('Your supporter membership')).toBeInTheDocument();
    expect(screen.getByText('Boost')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Manage subscription' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause membership' })).toBeInTheDocument();
  });

  it('pauses after confirming the dialog and shows the result', async () => {
    mockService.pauseMembership.mockResolvedValue({ ok: true });
    const onChange = renderCard();

    await userEvent.click(screen.getByRole('button', { name: 'Pause membership' }));
    expect(screen.getByText('Pause your membership?')).toBeInTheDocument();
    expect(mockService.pauseMembership).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId('Confirm.modal: Confirm'));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(mockService.pauseMembership).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Pause planned. Thanks for your support so far.')).toBeInTheDocument();
  });

  it('does not pause when the dialog is dismissed', async () => {
    renderCard();

    await userEvent.click(screen.getByRole('button', { name: 'Pause membership' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep it active' }));

    expect(mockService.pauseMembership).not.toHaveBeenCalled();
  });

  it('shows the pause date and keeps the membership without a dialog', async () => {
    mockService.resumeMembership.mockResolvedValue({ ok: true });
    const onChange = renderCard(subscription({ pauseScheduledAt: PAUSE_DATE }));

    expect(screen.getByText('Pauses on 21 September 2026')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pause membership' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Keep my membership' }));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(mockService.resumeMembership).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Pause cancelled. Your membership stays active.')).toBeInTheDocument();
  });

  it('shows a greyed supporter icon and resume button when paused', () => {
    renderCard(subscription({ status: 'paused', pausedAt: PAUSE_DATE }));

    expect(screen.getByText('Paused since 21 September 2026')).toBeInTheDocument();
    expect(screen.queryByText('Boost')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resume membership' })).toBeInTheDocument();
  });

  it('shows only manage subscription when set to end', () => {
    renderCard(subscription({ cancelAt: PAUSE_DATE }));

    expect(screen.getByText('Ends 21 September 2026')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Manage subscription' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Pause membership' })).not.toBeInTheDocument();
  });

  it('shows the error and a payment link when the resume payment is incomplete', async () => {
    mockService.resumeMembership.mockResolvedValue({
      ok: false,
      error: 'Your payment needs more action.',
      paymentUrl: 'https://invoice.stripe.com/i/1',
    });
    const onChange = renderCard(subscription({ status: 'paused', pausedAt: PAUSE_DATE }));

    await userEvent.click(screen.getByRole('button', { name: 'Resume membership' }));
    await userEvent.click(screen.getByTestId('Confirm.modal: Confirm'));

    expect(await screen.findByText('Your payment needs more action.')).toBeInTheDocument();
    expect(
      screen.getByText('Your membership stays paused until the payment is complete.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Complete payment' })).toHaveAttribute(
      'href',
      'https://invoice.stripe.com/i/1',
    );
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows only the message for other errors', async () => {
    mockService.pauseMembership.mockResolvedValue({ ok: false, error: 'Network error.' });
    renderCard();

    await userEvent.click(screen.getByRole('button', { name: 'Pause membership' }));
    await userEvent.click(screen.getByTestId('Confirm.modal: Confirm'));

    expect(await screen.findByText('Network error.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Complete payment' })).not.toBeInTheDocument();
  });
});
