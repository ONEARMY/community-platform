import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AdminComment } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { FactoryAdminComment } from 'src/test/factories/Comment';
import type { ContentState } from 'src/utils/contentState';
import { describe, expect, it, vi } from 'vitest';
import { CommentsPage } from './CommentsPage';

vi.mock('src/common/Toast/useToast', () => ({ useToast: () => ({ promise: vi.fn() }) }));
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRevalidator: () => ({ revalidate: vi.fn() }),
}));

const comment = FactoryAdminComment({
  comment: 'Have you tried a finer mesh?',
  sourceType: 'research_updates',
  createdAt: new Date('2026-08-20T10:00:00Z'),
  liveUrl: '/research/shredder?update_3#comment:7',
  notificationCount: 4,
  author: { id: 13, username: 'maker', displayName: 'Maker One' },
});

const renderPage = (
  comments: AdminComment[],
  {
    states = ['published'] as ContentState[],
    page = 1,
    totalPages = 1,
    unfilteredCount = comments.length,
  } = {},
) =>
  render(
    <MemoryRouter>
      <CommentsPage
        comments={comments}
        states={states}
        page={page}
        totalPages={totalPages}
        totalCount={comments.length}
        unfilteredCount={unfilteredCount}
      />
    </MemoryRouter>,
  );

describe('CommentsPage', () => {
  it('lists each comment with its type, live link, creator, date and notification count', () => {
    renderPage([comment]);

    expect(screen.getByRole('heading', { name: 'Comments' })).toBeInTheDocument();
    expect(screen.getByText('Research update')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Have you tried a finer mesh?' })).toHaveAttribute(
      'href',
      '/research/shredder?update_3#comment:7',
    );
    expect(screen.getByRole('button', { name: 'Maker One' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(screen.getByText('20 Aug 2026')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('marks replies', () => {
    renderPage([FactoryAdminComment({ ...comment, isReply: true })]);

    expect(screen.getByText('Research update (reply)')).toBeInTheDocument();
  });

  it('shows the text without a link when the source is unavailable', () => {
    renderPage([FactoryAdminComment({ ...comment, liveUrl: null })]);

    expect(screen.getByText('Have you tried a finer mesh?')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Have you tried a finer mesh?' }),
    ).not.toBeInTheDocument();
  });

  it('opens the edit and delete modals', async () => {
    renderPage([FactoryAdminComment({ ...comment, id: 7 })]);

    await userEvent.click(screen.getByRole('button', { name: 'Edit comment 7' }));
    expect(screen.getByRole('textbox')).toHaveValue('Have you tried a finer mesh?');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await userEvent.click(screen.getByRole('button', { name: 'Delete comment 7' }));
    expect(screen.getByText('Are you sure you want to delete this comment?')).toBeInTheDocument();
    expect(
      screen.getByText(
        'It disappears from the site. You can still find it here by filtering for deleted comments.',
      ),
    ).toBeInTheDocument();
  });

  it('disables actions on deleted comments', () => {
    renderPage([FactoryAdminComment({ ...comment, id: 7, deleted: true })]);

    expect(screen.getByRole('button', { name: 'Edit comment 7' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Delete comment 7' })).toBeDisabled();
  });

  it('shows each comment state', () => {
    renderPage(
      [
        FactoryAdminComment({ ...comment, id: 7, deleted: true }),
        FactoryAdminComment({ ...comment, id: 8, deleted: false }),
      ],
      { states: ['published', 'deleted'] },
    );

    expect(screen.getByText('Deleted')).toBeInTheDocument();
    expect(screen.getByText('Published')).toBeInTheDocument();
  });

  it('filters by state and shows the count against every comment', () => {
    renderPage([comment], { unfilteredCount: 3 });

    expect(screen.getByRole('button', { name: 'State Published' })).toBeInTheDocument();
    expect(screen.getByText('1 of 3')).toBeInTheDocument();
  });

  it('shows an empty state', () => {
    renderPage([]);

    expect(screen.getByText('No comments yet.')).toBeInTheDocument();
  });

  it('says when no comments match the filter', () => {
    renderPage([], { states: ['deleted'], unfilteredCount: 3 });

    expect(screen.getByRole('button', { name: 'State Deleted' })).toBeInTheDocument();
    expect(screen.getByText('No comments match this filter.')).toBeInTheDocument();
    expect(screen.getByText('0 of 3')).toBeInTheDocument();
  });

  it('paginates', () => {
    renderPage([comment], { page: 2, totalPages: 3 });

    expect(screen.getByLabelText('Go to page 2')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Go to previous page')).toHaveAttribute('href', '/?page=1');
    expect(screen.getByLabelText('Go to next page')).toHaveAttribute('href', '/?page=3');
  });
});
