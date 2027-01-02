import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { AmbassadorMember, ShareStats } from 'oa-shared';
import type { ComponentProps } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { GrowDashboardPage } from './GrowDashboardPage';

const shareStats: ShareStats = {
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
  top_members: [],
};

const members: AmbassadorMember[] = [
  {
    profile_id: 1,
    username: 'maker',
    display_name: 'Maker One',
    code: 'MAKERONE-X4K2',
    created_at: '2026-12-21T10:30:00Z',
    shares: 4,
    visits: 20,
    supporters: 3,
  },
];

const renderPage = (overrides: Partial<ComponentProps<typeof GrowDashboardPage>> = {}) =>
  render(
    <MemoryRouter initialEntries={['/admin/activity/grow']}>
      <GrowDashboardPage
        shareStats={shareStats}
        codes={48}
        supporters={5}
        members={members}
        page={1}
        totalPages={2}
        {...overrides}
      />
    </MemoryRouter>,
  );

describe('GrowDashboardPage', () => {
  it('shows the totals, including new supporters', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Grow' })).toBeInTheDocument();
    expect(screen.getByText('View only.')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('1.2K')).toBeInTheDocument();
    expect(screen.getByText('35')).toBeInTheDocument();
  });

  it('lists how members share, with counts and percentages', () => {
    renderPage();

    expect(screen.getByText('Copied the link').closest('li')).toHaveTextContent('1.1K (90%)');
    expect(screen.getByText('Sent from the share menu').closest('li')).toHaveTextContent(
      '120 (10%)',
    );
  });

  it('lists each code with its member, shares, visits, new supporters and date', () => {
    renderPage();

    const row = screen.getByRole('row', { name: /MAKERONE-X4K2/ });
    expect(within(row).getByRole('button', { name: 'Maker One' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(within(row).getByRole('cell', { name: '4' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '20' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '3' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '21 Dec 2026' })).toBeInTheDocument();
  });

  it('shows empty states when nobody has a code or has shared yet', () => {
    renderPage({
      shareStats: { ...shareStats, shares: 0, visits: 0, sharers: 0, methods: [] },
      codes: 0,
      supporters: 0,
      members: [],
      totalPages: 1,
    });

    expect(screen.getByText('No shares yet.')).toBeInTheDocument();
    expect(screen.getByText('No codes yet.')).toBeInTheDocument();
  });
});
