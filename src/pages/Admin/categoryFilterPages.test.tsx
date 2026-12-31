import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NewsPage } from './News/NewsPage';
import { ProjectsPage } from './Projects/ProjectsPage';
import { QuestionsPage } from './Questions/QuestionsPage';
import { ResearchPage } from './Research/ResearchPage';

const props = {
  states: ['published' as const],
  categories: [{ id: 12, name: 'Events' }],
  categoryId: 12,
  page: 1,
  totalPages: 1,
  totalCount: 0,
  unfilteredCount: 4,
};

describe('Category filter on the admin pages', () => {
  it.each<{ name: string; page: ReactElement }>([
    { name: 'News', page: <NewsPage {...props} news={[]} /> },
    { name: 'Projects', page: <ProjectsPage {...props} projects={[]} status="all" /> },
    { name: 'Research', page: <ResearchPage {...props} research={[]} /> },
    { name: 'Questions', page: <QuestionsPage {...props} questions={[]} /> },
  ])('shows the chosen category on $name', ({ page }) => {
    render(<RouterProvider router={createMemoryRouter([{ path: '/', element: page }])} />);

    const category = screen.getByRole('combobox', { name: /Category/ });
    expect(category.textContent).toContain('Category');
    expect(category.textContent).toContain('Events');
    expect(screen.getByRole('group', { name: 'Filters' }).contains(category)).toBe(true);
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(screen.getByText('0 of 4')).toBeInTheDocument();
  });
});
