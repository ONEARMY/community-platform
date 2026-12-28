import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { adminLabels } from 'src/pages/Admin/labels';
import { describe, expect, it } from 'vitest';
import { HomePage } from './HomePage';

const renderPage = (organisationCount: number, projectCount: number, reportCount = 0) =>
  render(
    <MemoryRouter>
      <HomePage
        organisationCount={organisationCount}
        projectCount={projectCount}
        reportCount={reportCount}
      />
    </MemoryRouter>,
  );

describe('Admin HomePage', () => {
  it('links each count to the list it counts', () => {
    renderPage(3, 1, 4);

    expect(screen.getByText('organisations to review')).toHaveTextContent('3');
    expect(screen.getByRole('button', { name: 'Review organisations' })).toHaveAttribute(
      'href',
      '/admin/organisations?status=awaiting-moderation',
    );
    expect(screen.getByText('project awaiting moderation')).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'See projects' })).toHaveAttribute(
      'href',
      '/admin/projects?status=awaiting-moderation',
    );
    expect(screen.getByText('open reports')).toHaveTextContent('4');
    expect(screen.getByRole('button', { name: 'Review reports' })).toHaveAttribute(
      'href',
      '/admin/reports',
    );
    expect(screen.queryByText(/Nothing is waiting/)).not.toBeInTheDocument();
  });

  it('leaves out what has nothing waiting', () => {
    renderPage(1, 0);

    expect(screen.getByText('organisation to review')).toBeInTheDocument();
    expect(screen.queryByText(/awaiting moderation/)).not.toBeInTheDocument();
  });

  it('shows open reports when nothing else is waiting', () => {
    renderPage(0, 0, 1);

    expect(screen.getByText('open report')).toHaveTextContent('1');
    expect(screen.queryByText(/Nothing is waiting/)).not.toBeInTheDocument();
  });

  it('says so when nothing is waiting', () => {
    renderPage(0, 0);

    expect(screen.getByText(/Nothing is waiting for you right now/)).toBeInTheDocument();
    expect(screen.queryByText(/to review/)).not.toBeInTheDocument();
  });

  it('links to the guides', () => {
    renderPage(0, 0);

    expect(screen.getByRole('link', { name: adminLabels.guides })).toHaveAttribute(
      'href',
      '/admin/guides',
    );
  });
});
