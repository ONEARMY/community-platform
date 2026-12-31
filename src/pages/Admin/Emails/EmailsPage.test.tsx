import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { EmailStats } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { EmailsPage } from './EmailsPage';

const OPEN_TRACKING_NOTE = 'No opens recorded yet. Open tracking may be turned off.';

const stats: EmailStats = {
  delivered: 1200,
  opened: 480,
  not_arrived: 7,
  weekly: [{ week_start: '2026-12-21', delivered: 40, opened: 10 }],
  news: [
    {
      id: 88,
      title: 'New machines',
      slug: 'new-machines',
      sent_at: '2026-12-21T10:00:00+00:00',
      delivered: 200,
      opened: 50,
      opens: 75,
      not_arrived: 2,
    },
  ],
  categories: [
    { category: 'news', delivered: 1000, opened: 460, opens: 900, not_arrived: 6 },
    { category: 'moderation_accepted', delivered: 200, opened: 20, opens: 21, not_arrived: 1 },
  ],
};

const renderPage = (overrides: Partial<EmailStats> = {}) =>
  render(
    <MemoryRouter initialEntries={['/admin/emails']}>
      <EmailsPage stats={{ ...stats, ...overrides }} />
    </MemoryRouter>,
  );

const cellTexts = (row: HTMLElement) =>
  within(row)
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

describe('EmailsPage', () => {
  it('shows the totals and says nothing can be changed', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Emails' })).toBeInTheDocument();
    expect(screen.getByText('View only.')).toBeInTheDocument();
    expect(screen.getByText('1,200')).toBeInTheDocument();
    expect(screen.getByText('480')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.queryByText(OPEN_TRACKING_NOTE)).not.toBeInTheDocument();
  });

  it('shows how each news email did, linked to the post', () => {
    renderPage();

    const row = screen.getByRole('row', { name: /New machines/ });
    expect(within(row).getByRole('link')).toHaveAttribute('href', '/news/new-machines');
    expect(cellTexts(row)).toEqual(['New machines', '21 Dec 2026', '200', '50 (25%)', '75', '2']);
  });

  it('names each type of email', () => {
    renderPage();

    const row = screen.getByRole('row', { name: /Organisation accepted/ });
    expect(cellTexts(row)).toEqual(['Organisation accepted', '200', '20 (10%)', '21', '1']);
  });

  it('says when open tracking may be off', () => {
    renderPage({ opened: 0 });

    expect(screen.getByText(OPEN_TRACKING_NOTE)).toBeInTheDocument();
  });

  it('shows empty states before any email is recorded', () => {
    renderPage({ delivered: 0, opened: 0, not_arrived: 0, news: [], categories: [] });

    expect(screen.getByText('No news emails yet.')).toBeInTheDocument();
    expect(screen.getByText('No emails yet.')).toBeInTheDocument();
    expect(screen.queryByText(OPEN_TRACKING_NOTE)).not.toBeInTheDocument();
  });
});
