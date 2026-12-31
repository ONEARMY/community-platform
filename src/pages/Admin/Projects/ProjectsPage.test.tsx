import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { AdminProject } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import type { ModerationStatusFilter } from 'src/pages/Admin/ModerationFilter';
import type { ContentState } from 'src/utils/contentState';
import { FactoryAdminProject } from 'src/test/factories/Library';
import { describe, expect, it } from 'vitest';
import { ProjectsPage } from './ProjectsPage';

const project = FactoryAdminProject({
  title: 'Plastic bench',
  slug: 'plastic-bench',
  author: { id: 13, username: 'maker', displayName: 'Maker One' },
  category: 'Furniture',
  difficultyLevel: 'very-hard',
  moderation: 'awaiting-moderation',
  publishedAt: new Date('2026-08-20T10:00:00Z'),
  stepCount: 7,
  commentCount: 12,
  totalViews: 345,
  remakeCount: 2,
});

const renderPage = (
  projects: AdminProject[],
  page = 1,
  totalPages = 1,
  status: ModerationStatusFilter = 'all',
  states: ContentState[] = ['published'],
  unfilteredCount = projects.length,
) =>
  render(
    <MemoryRouter>
      <ProjectsPage
        projects={projects}
        status={status}
        states={states}
        categories={[]}
        categoryId={null}
        page={page}
        totalPages={totalPages}
        totalCount={projects.length}
        unfilteredCount={unfilteredCount}
      />
    </MemoryRouter>,
  );

const cellsOf = (title: string) =>
  within(screen.getByText(title).closest('tr')!).getAllByRole('cell');

describe('ProjectsPage', () => {
  it('lists each project with its details', () => {
    renderPage([project]);

    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Maker One' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(cellsOf('Plastic bench').map((cell) => cell.textContent)).toEqual([
      'Plastic bench',
      'Maker One',
      'Furniture',
      'Very Hard',
      'Published',
      'Awaiting moderation',
      '20 Aug 2026',
      '7',
      '12',
      '345',
      '2',
    ]);
  });

  it('links each project to its live page', () => {
    renderPage([project]);

    expect(screen.getByRole('link', { name: 'Plastic bench' })).toHaveAttribute(
      'href',
      '/library/plastic-bench',
    );
  });

  it('shows the state of a draft in the State column', () => {
    renderPage([FactoryAdminProject({ ...project, isDraft: true, publishedAt: null })], 1, 1, 'all', [
      'draft',
    ]);

    expect(cellsOf('Plastic bench')[4]).toHaveTextContent('Draft');
    expect(cellsOf('Plastic bench')[6]).toBeEmptyDOMElement();
  });

  it('greys out a deleted project and does not link to it', () => {
    renderPage([FactoryAdminProject({ ...project, deleted: true, isDraft: true })], 1, 1, 'all', [
      'deleted',
    ]);

    expect(cellsOf('Plastic bench')[0]).toHaveTextContent(/^Plastic bench$/);
    expect(cellsOf('Plastic bench')[4]).toHaveTextContent('Deleted');
    expect(screen.getByText('Plastic bench').closest('tr')).toHaveClass('bg-muted');
    expect(screen.queryByRole('link', { name: 'Plastic bench' })).not.toBeInTheDocument();
  });

  it('leaves optional fields empty when a project has none', () => {
    renderPage([
      FactoryAdminProject({
        ...project,
        category: null,
        difficultyLevel: null,
        moderation: null,
        publishedAt: null,
      }),
    ]);

    const cells = cellsOf('Plastic bench');
    for (const index of [2, 3, 5, 6]) {
      expect(cells[index]).toBeEmptyDOMElement();
    }
  });

  it('keeps an unavailable author visible without a profile link', () => {
    renderPage([FactoryAdminProject({ ...project, author: null })]);

    expect(screen.getByText('Author unavailable')).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('renders an author without a username as plain text', () => {
    renderPage([FactoryAdminProject({ ...project, author: { displayName: 'Maker One', username: null } })]);

    expect(screen.getByText('Maker One')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Maker One' })).not.toBeInTheDocument();
  });

  it('shows an empty state when there are no projects', () => {
    renderPage([]);

    expect(screen.getByText('No projects yet.')).toBeInTheDocument();
  });

  it('says so when no projects match the chosen filters', () => {
    renderPage([], 1, 1, 'rejected', ['published'], 13);

    expect(screen.getByText('Moderation: Rejected')).toBeInTheDocument();
    expect(screen.getByText('No projects match this filter.')).toBeInTheDocument();
  });

  it('shows the published filter and how many projects it hides', () => {
    renderPage([project], 1, 1, 'all', ['published'], 13);

    expect(screen.getByText('State: Published')).toBeInTheDocument();
    expect(screen.getByText('1 of 13')).toBeInTheDocument();
  });

  it("says projects can't be accepted here", () => {
    renderPage([project]);

    expect(screen.getByRole('note')).toHaveTextContent("You can't accept them here yet");
  });

  it('has no create, edit or delete controls', () => {
    renderPage([project]);

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Filter',
      '', 'Maker One',
    ]);
    expect(screen.getByRole('button', { name: 'Remove State: Published' })).toBeInTheDocument();
  });

  it('pages through the projects', () => {
    renderPage([project], 2, 3);

    expect(screen.getByLabelText('Go to page 2')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Go to previous page')).toHaveAttribute('href', '/?page=1');
    expect(screen.getByLabelText('Go to next page')).toHaveAttribute('href', '/?page=3');
  });
});
