import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { ShareStats } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SharesPage } from './SharesPage';

const stats: ShareStats = {
  shares: 1200,
  visits: 35,
  sharers: 8,
  weekly: [
    { week_start: '2026-12-14', shares: 3, visits: 1 },
    { week_start: '2026-12-21', shares: 1, visits: 0 },
  ],
  methods: [
    { method: 'copy_link', total: 1080 },
    { method: 'share_sheet', total: 120 },
  ],
  top_members: [
    { profile_id: 1, username: 'maker', display_name: 'Maker One', shares: 4, visits: 20 },
    { profile_id: 2, username: null, display_name: 'No Username', shares: 2, visits: 6 },
  ],
};

const renderPage = (overrides: Partial<ShareStats> = {}) =>
  render(
    <MemoryRouter initialEntries={['/admin/shares']}>
      <SharesPage stats={{ ...stats, ...overrides }} />
    </MemoryRouter>,
  );

describe('SharesPage', () => {
  it('shows the totals and says nothing can be changed', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Shares' })).toBeInTheDocument();
    expect(screen.getByText('View only.')).toBeInTheDocument();
    expect(screen.getByText('1,200')).toBeInTheDocument();
    expect(screen.getByText('35')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('lists how members share, with counts and percentages', () => {
    renderPage();

    expect(screen.getByText('Copied the link').closest('li')).toHaveTextContent('1,080 (90%)');
    expect(screen.getByText('Sent from the share menu').closest('li')).toHaveTextContent(
      '120 (10%)',
    );
  });

  it('lists members with their shares and visits, linked to their profile', () => {
    renderPage();

    const row = screen.getByRole('row', { name: /Maker One/ });
    expect(within(row).getByRole('button', { name: 'Maker One' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '4' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '20' })).toBeInTheDocument();
    expect(screen.getByText('No Username')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'No Username' })).not.toBeInTheDocument();
  });

  it('shows empty states when nobody has shared yet', () => {
    renderPage({ shares: 0, visits: 0, sharers: 0, methods: [], top_members: [] });

    expect(screen.getAllByText('No shares yet.')).toHaveLength(2);
  });
});
