import '@testing-library/jest-dom/vitest';

import { MemoryRouter } from 'react-router';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProfileContributions } from './ProfileContributions';

import type { Question, UserCreatedDocs } from 'oa-shared';

const mockAnswers: Partial<Question>[] = [
  {
    id: 1,
    slug: 'question-doc-1',
    title: 'Question Doc 1',
    usefulCount: 2,
    acceptedAnswerId: 5,
  },
];

describe('ProfileContributions', () => {
  it('renders only the answers section, linking to the accepted comment', () => {
    render(
      <MemoryRouter>
        <ProfileContributions docs={{ projects: [], research: [], answers: mockAnswers }} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('Library')).not.toBeInTheDocument();
    expect(screen.queryByText('Research')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Accepted answers (1)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Question Doc 1/ })).toHaveAttribute(
      'href',
      '/questions/question-doc-1?utm_source=user-profile#comment:5',
    );
  });

  it('reveals the remaining projects in place and focuses the first new one', () => {
    const projects = [1, 2, 3, 4, 5].map((id) => ({ id, slug: `p-${id}`, title: `Project ${id}` }));
    render(
      <MemoryRouter>
        <ProfileContributions
          docs={{ projects: projects as UserCreatedDocs['projects'], research: [], answers: [] }}
        />
      </MemoryRouter>,
    );
    expect(screen.queryByText('Project 2')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /See more projects/i }));

    expect(screen.getByText('Project 1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Project 2/ })).toHaveFocus();
    expect(screen.queryByRole('button', { name: /See more/i })).not.toBeInTheDocument();
  });

  it('orders projects by useful count, then views', () => {
    const projects = [
      { id: 1, slug: 'p-1', title: 'Project 1', usefulCount: 1, totalViews: 500 },
      { id: 2, slug: 'p-2', title: 'Project 2', usefulCount: 3, totalViews: 10 },
      { id: 3, slug: 'p-3', title: 'Project 3', usefulCount: 1, totalViews: 900 },
    ];
    render(
      <MemoryRouter>
        <ProfileContributions
          docs={{ projects: projects as UserCreatedDocs['projects'], research: [], answers: [] }}
        />
      </MemoryRouter>,
    );
    const titles = screen.getAllByRole('link').map((link) => link.textContent);
    expect(titles[0]).toContain('Project 2');
    expect(titles[1]).toContain('Project 3');
    expect(titles[2]).toContain('Project 1');
  });

  it('renders nothing when there are no contributions', () => {
    const { container } = render(
      <MemoryRouter>
        <ProfileContributions docs={{ projects: [], research: [], answers: [] }} />
      </MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
