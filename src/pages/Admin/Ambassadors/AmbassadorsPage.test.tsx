import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { AmbassadorStats } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AmbassadorsPage } from './AmbassadorsPage';

const stats: AmbassadorStats = {
  codes: 1250,
  shared: 48,
  opened: 17,
  weekly: [
    { week_start: '2026-12-14', total: 3 },
    { week_start: '2026-12-21', total: 1 },
  ],
  members: [
    {
      profile_id: 1,
      username: 'maker',
      display_name: 'Maker One',
      code: 'MAKERONE-X4K2',
      created_at: '2026-12-21T10:30:00Z',
      shares: 4,
      visits: 20,
    },
  ],
};

const renderPage = (overrides: Partial<AmbassadorStats> = {}) =>
  render(
    <MemoryRouter initialEntries={['/admin/ambassadors']}>
      <AmbassadorsPage stats={{ ...stats, ...overrides }} page={1} totalPages={1} />
    </MemoryRouter>,
  );

describe('AmbassadorsPage', () => {
  it('shows the totals and says what is not counted yet', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Ambassadors' })).toBeInTheDocument();
    expect(screen.getByText('View only.')).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent("New supporters aren't counted here yet.");
    expect(screen.getByText('1,250')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('17')).toBeInTheDocument();
  });

  it('lists each code with its member, shares, visits and date', () => {
    renderPage();

    const row = screen.getByRole('row', { name: /MAKERONE-X4K2/ });
    expect(within(row).getByRole('button', { name: 'Maker One' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(within(row).getByRole('cell', { name: '4' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '20' })).toBeInTheDocument();
    expect(within(row).getByRole('cell', { name: '21 Dec 2026' })).toBeInTheDocument();
  });

  it('shows an empty state when nobody has a code yet', () => {
    renderPage({ codes: 0, shared: 0, opened: 0, members: [] });

    expect(screen.getByText('No codes yet.')).toBeInTheDocument();
  });
});
