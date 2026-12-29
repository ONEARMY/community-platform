import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AdminSidebar } from './AdminSidebar';
import { findAdminPage } from './adminSections';
import { adminLabels } from './labels';

beforeAll(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
});

const renderAt = (path: string, organisationCount = 0) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <SidebarProvider>
        <AdminSidebar {...findAdminPage(path)!} organisationCount={organisationCount} />
      </SidebarProvider>
    </MemoryRouter>,
  );

const itemFor = (page: string) =>
  within(screen.getByRole('link', { name: new RegExp(`^${page}`) }).closest('li')!);

const linksIn = (section: string) =>
  within(screen.getByRole('navigation', { name: section }))
    .getAllByRole('link')
    .map((link) => link.textContent);

describe('AdminSidebar', () => {
  it('shows only the pages of the current section', () => {
    renderAt('/admin/comments');

    expect(linksIn('Activity')).toEqual(['Overview', 'Comments', 'Messages', 'Reports', 'Notifications', 'Shares', 'Audit log']);
    expect(screen.queryByRole('link', { name: 'News' })).not.toBeInTheDocument();
  });

  it('shows the section name at the top', () => {
    renderAt('/admin/settings/theme');

    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('marks only the current page', () => {
    renderAt('/admin/messages');

    expect(screen.getByRole('link', { name: /^Messages/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /^Messages/ })).toHaveAttribute('data-active');
    expect(screen.getByRole('link', { name: 'Comments' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Comments' })).not.toHaveAttribute('data-active');
  });

  it('marks a guide without marking the list of guides', () => {
    renderAt('/admin/guides/badges');

    expect(screen.getByRole('link', { name: 'Badges' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'All guides' })).not.toHaveAttribute('aria-current');
  });

  it('marks the pages where nothing can be changed', () => {
    renderAt('/admin/comments');

    expect(itemFor('Messages').getByRole('img', { name: adminLabels.viewOnly })).toBeInTheDocument();
    expect(itemFor('Notifications').getByRole('img', { name: adminLabels.viewOnly })).toBeInTheDocument();
    expect(itemFor('Comments').queryByRole('img', { name: adminLabels.viewOnly })).not.toBeInTheDocument();
  });

  it('explains the eye on hover', async () => {
    const user = userEvent.setup();
    renderAt('/admin/comments');

    await user.hover(itemFor('Messages').getByRole('img', { name: adminLabels.viewOnly }));

    expect(await screen.findByRole('tooltip')).toHaveTextContent(adminLabels.viewOnly);
  });

  it('counts the organisations to review', () => {
    renderAt('/admin/users', 3);

    expect(itemFor('Organisations').getByText('3')).toHaveTextContent('3 to review');
  });

  it('leaves out the count when no organisations are waiting', () => {
    renderAt('/admin/users');

    expect(itemFor('Organisations').queryByText('to review')).not.toBeInTheDocument();
  });

  it('shows a decorative icon for every page alongside eyes and counts', () => {
    renderAt('/admin/users', 3);

    for (const link of screen.getAllByRole('link')) {
      expect(link.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
    }

    expect(itemFor('Overview').getByRole('img', { name: adminLabels.viewOnly })).toBeInTheDocument();
    expect(itemFor('Organisations').getByText('3')).toHaveTextContent('3 to review');
  });
});
