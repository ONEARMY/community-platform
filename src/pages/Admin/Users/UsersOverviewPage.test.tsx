import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { UsersOverviewPage } from './UsersOverviewPage';

vi.mock('src/pages/Admin/WeeklyCard', () => ({ WeeklyCard: () => null }));

const tiers = [
  { badge_id: 1, badge_name: 'Start', supporter_count: 3 },
  { badge_id: 2, badge_name: 'Boost', supporter_count: 1 },
];

const renderPage = (supporterBadgeCounts = tiers) =>
  render(
    <MemoryRouter initialEntries={['/admin/users']}>
      <UsersOverviewPage
        accounts={40}
        recentAccounts={6}
        organisationsToReview={2}
        weekly={[]}
        checklist={null}
        profileTypeCounts={[
          { profile_type_id: 1, name: 'member', display_name: 'Member', profile_count: 30 },
        ]}
        supporterBadgeCounts={supporterBadgeCounts}
      />
    </MemoryRouter>,
  );

describe('UsersOverviewPage', () => {
  it('adds up the tiers and shows each as a share', () => {
    renderPage();

    expect(screen.getByRole('link', { name: /Across all tiers/ })).toHaveTextContent('4');
    expect(screen.getByText('Start').closest('li')).toHaveTextContent('3 (75%)');
    expect(screen.getByText('Member').closest('li')).toHaveTextContent('30 (75%)');
  });

  it('links to every other Audience page', () => {
    renderPage();

    const nav = screen.getByRole('navigation', { name: 'Audience pages' });
    expect(nav).toHaveTextContent('Segments');
    expect(nav).not.toHaveTextContent('Overview');
  });

  it('shows no supporter cards without memberships', () => {
    renderPage([]);

    expect(screen.queryByText('Across all tiers.')).not.toBeInTheDocument();
    expect(screen.queryByText('Supporters by tier')).not.toBeInTheDocument();
  });
});
