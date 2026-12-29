import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { AuditEntry } from './AuditLogPage';
import { AuditLogPage } from './AuditLogPage';

const entry = (overrides: Partial<AuditEntry> = {}): AuditEntry => ({
  id: 1,
  createdAt: '2026-12-17T10:30:00.000Z',
  recordId: 7,
  profile: { id: 11, username: 'acme-lab', displayName: 'Acme Lab' },
  changes: [
    {
      field: 'Status',
      from: { text: 'Awaiting moderation', status: 'awaiting-moderation' },
      to: { text: 'Accepted', status: 'accepted' },
    },
    { field: 'Feedback', from: { text: null, status: null }, to: { text: 'Looks good', status: null } },
  ],
  changedBy: { id: 12, username: 'jane', displayName: 'Jane' },
  changedVia: 'authenticated',
  ...overrides,
});

const renderPage = (
  entries: AuditEntry[],
  props: Partial<Parameters<typeof AuditLogPage>[0]> = {},
  url = '/admin/audit-log',
) => {
  const router = createMemoryRouter(
    [
      {
        path: '/admin/audit-log',
        element: (
          <AuditLogPage
            entries={entries}
            page={1}
            totalPages={1}
            search={null}
            filteredProfile={null}
            {...props}
          />
        ),
      },
    ],
    { initialEntries: [url] },
  );

  render(<RouterProvider router={router} />);
  return router;
};

describe('AuditLogPage', () => {
  it('shows who changed what on which profile', () => {
    renderPage([entry()]);

    expect(screen.getByRole('button', { name: 'Acme Lab' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(screen.getByRole('button', { name: 'Jane' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(screen.getByText('Status').nextElementSibling).toHaveTextContent(
      'Awaiting moderation→toAccepted',
    );
    expect(screen.getByText('Feedback').nextElementSibling).toHaveTextContent('None→toLooks good');
    expect(screen.getByText('App')).toBeInTheDocument();
    expect(screen.getByText('17 Dec 2026, 10:30')).toBeInTheDocument();
  });

  it('shows changes made outside the app and deleted profiles', () => {
    renderPage([entry({ profile: null, changedBy: null, changedVia: 'postgres' })]);

    expect(screen.getByText('Profile 7')).toBeInTheDocument();
    expect(screen.getByText('Database (postgres)')).toBeInTheDocument();
  });

  it('shows an empty state', () => {
    renderPage([]);

    expect(screen.getByText('No changes logged yet.')).toBeInTheDocument();
  });

  it('shows which profile is filtered, with a way back to all changes', () => {
    renderPage([], { filteredProfile: { id: 21, username: 'acme-lab', displayName: 'Acme Lab' } });

    expect(screen.getByRole('button', { name: 'Acme Lab' })).toHaveAttribute(
      'aria-haspopup',
      'dialog',
    );
    expect(screen.getByRole('link', { name: 'Show all changes' })).toHaveAttribute(
      'href',
      '/admin/audit-log',
    );
    expect(screen.getByText('No changes found.')).toBeInTheDocument();
  });

  it('searches by profile, replacing a profile filter', () => {
    const router = renderPage([], {}, '/admin/audit-log?profile=7&page=2');

    fireEvent.change(screen.getByLabelText('Search audit log by profile'), {
      target: { value: ' acme ' },
    });
    fireEvent.submit(screen.getByRole('search'));

    expect(router.state.location.search).toBe('?q=acme');
  });
});
