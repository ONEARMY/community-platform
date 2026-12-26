import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import type { ChecklistStats } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { checklist } from 'src/pages/News/labels';
import { describe, expect, it } from 'vitest';
import { OnboardingPage } from './OnboardingPage';

const stats: ChecklistStats = {
  members: 40,
  complete_profile: 30,
  share_community: 10,
  download_app: 5,
  finished: 4,
  dismissed: 7,
};

const renderPage = (overrides: Partial<ChecklistStats> = {}) =>
  render(
    <MemoryRouter initialEntries={['/admin/onboarding']}>
      <OnboardingPage stats={{ ...stats, ...overrides }} since="2026-12-17T00:00:00Z" />
    </MemoryRouter>,
  );

const expectStep = (label: string, total: string) =>
  expect(screen.getByText(label).closest('li')).toHaveTextContent(total);

describe('OnboardingPage', () => {
  it('shows the totals and who they count', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Onboarding' })).toBeInTheDocument();
    expect(screen.getByText('View only.')).toBeInTheDocument();
    expect(screen.getByText(/Joined since 17 December 2026/)).toBeInTheDocument();
    expect(screen.getByText('40')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('shows the percentage of new members who completed each step', () => {
    renderPage();

    expectStep(checklist.actions.createAccount, '40 (100%)');
    expectStep(checklist.actions.completeProfile, '30 (75%)');
    expectStep(checklist.actions.shareCommunity, '10 (25%)');
    expectStep(checklist.actions.downloadApp, '5 (12.5%)');
  });

  it('shows an empty state when nobody has joined yet', () => {
    renderPage({ members: 0 });

    expect(screen.getByText('No new members yet.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
