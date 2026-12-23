import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AdminPageHeader } from './AdminPageHeader';
import { adminLabels } from './labels';

const LIVE_SITE_NOTE = /open it on the live site/;

const renderAt = (path: string, isChangedOnLiveSite?: boolean) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AdminPageHeader
        title="Projects"
        description="Every library project."
        isChangedOnLiveSite={isChangedOnLiveSite}
      />
    </MemoryRouter>,
  );

describe('AdminPageHeader', () => {
  it('describes the page', () => {
    renderAt('/admin/tags');

    expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByText('Every library project.')).toBeInTheDocument();
    expect(screen.queryByText(`${adminLabels.viewOnly}.`)).not.toBeInTheDocument();
  });

  it('shows a note above the title', () => {
    render(
      <MemoryRouter initialEntries={['/admin/tags']}>
        <AdminPageHeader title="Projects" description="Every library project." note="Ask first." />
      </MemoryRouter>,
    );

    const note = screen.getByRole('note');
    const title = screen.getByRole('heading', { level: 1 });

    expect(note).toHaveTextContent('Ask first.');
    expect(note.compareDocumentPosition(title)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('marks a view-only page', () => {
    renderAt('/admin/audit-log');

    expect(screen.getByText(`${adminLabels.viewOnly}.`)).toBeInTheDocument();
    expect(screen.queryByText(LIVE_SITE_NOTE)).not.toBeInTheDocument();
  });

  it('says where to change what a view-only page lists', () => {
    renderAt('/admin/projects', true);

    expect(screen.getByText(LIVE_SITE_NOTE)).toBeInTheDocument();
  });
});
