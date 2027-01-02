import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { type AdminHomeOverview, adminHomeService } from 'src/services/adminHomeService';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

const OVERVIEW: AdminHomeOverview = {
  weekCounts: {
    accounts: { thisWeek: 14, lastWeek: 1250 },
    posts: { thisWeek: 6, lastWeek: 9 },
    comments: { thisWeek: 31, lastWeek: 28 },
    shares: { thisWeek: 0, lastWeek: 3 },
  },
  latestPosts: [
    {
      id: 4,
      type: 'projects',
      title: 'Plastic bench',
      href: '/library/plastic-bench',
      author: 'Ana',
      publishedAt: '2026-12-20T10:00:00.000Z',
    },
    {
      id: 4,
      type: 'remakes',
      title: 'Plastic bench',
      href: '/library/plastic-bench#remakes',
      author: null,
      publishedAt: '2026-12-19T10:00:00.000Z',
    },
  ],
};

const getOverview = vi.spyOn(adminHomeService, 'getOverview');

const renderPage = (organisationCount = 0, projectCount = 0) =>
  render(
    <MemoryRouter>
      <HomePage organisationCount={organisationCount} projectCount={projectCount} />
    </MemoryRouter>,
  );

beforeEach(() => {
  getOverview.mockResolvedValue(OVERVIEW);
});

describe('Admin HomePage', () => {
  it('links each count to the list it counts', () => {
    renderPage(3, 1);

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
    expect(screen.queryByText(/Nothing is waiting/)).not.toBeInTheDocument();
  });

  it('leaves out what has nothing waiting', () => {
    renderPage(1);

    expect(screen.getByText('organisation to review')).toBeInTheDocument();
    expect(screen.queryByText(/awaiting moderation/)).not.toBeInTheDocument();
  });

  it('says so when nothing is waiting', () => {
    renderPage();

    expect(screen.getByText('Nothing is waiting for you right now.')).toBeInTheDocument();
    expect(screen.queryByText(/to review/)).not.toBeInTheDocument();
  });

  it.each([
    ['New accounts', '14', '1.3K last week', '/admin/users'],
    ['New posts', '6', '9 last week', '/admin/content'],
    ['Comments', '31', '28 last week', '/admin/comments'],
    ['Shares', '0', '3 last week', '/admin/activity/grow'],
  ])('compares %s with last week and links to its page', async (title, value, detail, href) => {
    renderPage();

    const card = await screen.findByRole('link', { name: new RegExp(`^${title}`) });

    expect(card).toHaveAttribute('href', href);
    expect(within(card).getByText(value)).toBeInTheDocument();
    expect(within(card).getByText(detail)).toBeInTheDocument();
  });

  it('links the latest posts to where people see them', async () => {
    renderPage();

    const [project, remake] = await screen.findAllByRole('link', { name: 'Plastic bench' });

    expect(project).toHaveAttribute('href', '/library/plastic-bench');
    expect(screen.getByText('Project by Ana')).toBeInTheDocument();
    expect(remake).toHaveAttribute('href', '/library/plastic-bench#remakes');
    expect(screen.getByText('Remake')).toBeInTheDocument();
  });

  it('says so when nothing is published yet', async () => {
    getOverview.mockResolvedValue({ ...OVERVIEW, latestPosts: [] });
    renderPage();

    expect(await screen.findByText(/Nothing published yet/)).toBeInTheDocument();
  });

  it('shows what needs attention before the rest has loaded', () => {
    getOverview.mockReturnValue(new Promise(() => {}));
    renderPage(3);

    expect(screen.getByText('organisations to review')).toHaveTextContent('3');
    expect(screen.queryByText(/last week/)).not.toBeInTheDocument();
  });

  it('keeps what needs attention and the shortcuts when the rest fails', async () => {
    getOverview.mockRejectedValue(new Error('Timed out'));
    renderPage(3);

    expect(await screen.findByRole('alert')).toHaveTextContent(/Refresh the page to try again/);
    expect(screen.getByText('organisations to review')).toHaveTextContent('3');
    expect(screen.getByRole('button', { name: 'Write news' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'This week' })).not.toBeInTheDocument();
  });

  it.each([
    ['Write news', '/news/create'],
    ['Change the banner', '/admin/banners'],
    ['Read the guides', '/admin/guides'],
  ])('has a shortcut to %s', (name, href) => {
    renderPage();

    expect(screen.getByRole('button', { name })).toHaveAttribute('href', href);
  });
});
