import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { ContentState } from 'src/utils/contentState';
import type { AdminResearchItem } from './ResearchPage';
import { ResearchPage } from './ResearchPage';

const item: AdminResearchItem = {
  id: 1,
  title: 'Shredder gearbox',
  slug: 'shredder-gearbox',
  status: 'in-progress',
  isDraft: false,
  deleted: false,
  publishedAt: '2026-08-20T10:00:00Z',
  createdAt: '2026-08-01T10:00:00Z',
  totalViews: 120,
  totalUseful: 7,
  updateCount: 3,
  collaboratorCount: 0,
  category: 'Machines',
  author: { id: 13, username: 'maker', displayName: 'Maker One' },
};

const renderPage = (
  research: AdminResearchItem[],
  page = 1,
  totalPages = 1,
  states: ContentState[] = ['published'],
  unfilteredCount = research.length,
) =>
  render(
    <MemoryRouter initialEntries={['/admin/research']}>
      <ResearchPage
        research={research}
        states={states}
        categories={[]}
        categoryId={null}
        page={page}
        totalPages={totalPages}
        totalCount={research.length}
        unfilteredCount={unfilteredCount}
      />
    </MemoryRouter>,
  );

describe('ResearchPage', () => {
  it('lists each research topic with its details and a link to the live page', () => {
    renderPage([item]);

    expect(screen.getByRole('heading', { name: 'Research' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shredder gearbox' })).toHaveAttribute(
      'href',
      '/research/shredder-gearbox',
    );
    expect(screen.getByRole('button', { name: 'Maker One' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );

    const row = screen.getByRole('row', { name: /Shredder gearbox/ });
    expect(within(row).getByText('Machines')).toBeInTheDocument();
    expect(within(row).getByText('In progress')).toBeInTheDocument();
    expect(within(row).getByText('Published')).toBeInTheDocument();
    expect(within(row).getByText('120')).toBeInTheDocument();
    expect(within(row).getByText('7')).toBeInTheDocument();
    expect(within(row).getByText('3')).toBeInTheDocument();
    expect(within(row).getByText('20 Aug 2026')).toBeInTheDocument();
  });

  it('marks drafts', () => {
    renderPage([{ ...item, isDraft: true }], 1, 1, ['draft']);

    const table = within(screen.getByRole('table'));
    expect(table.getByText('Draft')).toBeInTheDocument();
    expect(table.queryByText('Published')).not.toBeInTheDocument();
  });

  it('shows that a topic has collaborators', () => {
    renderPage([{ ...item, collaboratorCount: 2 }]);

    expect(screen.getByTitle('2 collaborators')).toBeInTheDocument();
  });

  it('shows no collaborators indicator when there are none', () => {
    renderPage([item]);

    expect(screen.queryByTitle(/collaborators/)).not.toBeInTheDocument();
  });

  it('keeps a soft-deleted topic in the list but greyed out', () => {
    renderPage([{ ...item, deleted: true }], 1, 1, ['deleted']);

    const row = screen.getByRole('row', { name: /Shredder gearbox/ });
    expect(row).toHaveClass('text-muted-foreground');
    expect(within(row).getByText('Deleted')).toBeInTheDocument();
  });

  it('does not grey out an active topic', () => {
    renderPage([item]);

    expect(screen.getByRole('row', { name: /Shredder gearbox/ })).not.toHaveClass('text-muted-foreground');
  });

  it('renders an author without a username as plain text', () => {
    renderPage([{ ...item, author: { username: null, displayName: 'Maker One' } }]);

    expect(screen.getByText('Maker One')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Maker One' })).not.toBeInTheDocument();
  });

  it('has no create, edit or delete controls', () => {
    renderPage([item]);

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Search',
      'State Published',
      'Maker One',
    ]);
  });

  it('shows an empty state', () => {
    renderPage([]);

    expect(screen.getByText('No research yet.')).toBeInTheDocument();
  });

  it('says so when no research matches the filter and shows how many are hidden', () => {
    renderPage([], 1, 1, ['published', 'draft'], 6);

    expect(screen.getByText('No research matches this filter.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'State Published, Draft' })).toBeInTheDocument();
    expect(screen.getByText('0 of 6')).toBeInTheDocument();
  });

  it('shows every state when every state is chosen', () => {
    renderPage([item], 1, 1, ['published', 'draft', 'deleted']);

    expect(
      screen.getByRole('button', { name: 'State Published, Draft, Deleted' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Total: 1')).toBeInTheDocument();
  });

  it('links to the neighbouring pages', () => {
    renderPage([item], 2, 3);

    expect(screen.getByLabelText('Go to page 2')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Go to previous page')).toHaveAttribute(
      'href',
      '/admin/research?page=1',
    );
    expect(screen.getByLabelText('Go to next page')).toHaveAttribute(
      'href',
      '/admin/research?page=3',
    );
  });

  it('hides pagination when there is one page', () => {
    renderPage([item]);

    expect(screen.queryByLabelText('Go to next page')).not.toBeInTheDocument();
  });
});
