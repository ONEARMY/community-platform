import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ActivityIndexPage } from './Activity/ActivityIndexPage';
import { ADMIN_SECTIONS } from './adminSections';
import { ContentIndexPage } from './Content/ContentIndexPage';
import { SettingsIndexPage } from './Settings/SettingsIndexPage';

const contentCounts = {
  news: 4,
  projects: 1264,
  projectsToModerate: 2,
  remakes: 1,
  research: 0,
  questions: 7,
  mapPins: 9,
  categories: 1,
  tags: 6,
};

const activityCounts = {
  comments: 5,
  messages: 3,
  notifications: 20,
  notificationsRead: 8,
  emails: 14,
  emailsOpened: 6,
  shares: 1,
  visits: 11,
  auditChanges: 2,
};

const settings = {
  colours: [{ name: 'Primary', value: '#fee77b' }],
  bannerText: 'The academy is open',
  hasNewsCta: true,
  hasWelcomeEmail: false,
  growPhotoCount: 4,
};

const renderPage = (page: ReactElement) => render(<MemoryRouter>{page}</MemoryRouter>);

const cardFor = (page: string) =>
  screen.getByRole('link', { name: page }).closest('li') as HTMLElement;

describe('Admin section indexes', () => {
  it.each([
    ['Content', <ContentIndexPage key="content" counts={contentCounts} />],
    ['Activity', <ActivityIndexPage key="activity" counts={activityCounts} />],
    ['Settings', <SettingsIndexPage key="settings" settings={settings} />],
  ])('describes and links to every page in %s, with a fact', (label, page) => {
    renderPage(page);

    const pages = ADMIN_SECTIONS.find((section) => section.label === label)!.pages.slice(1);

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      pages.map(({ href }) => href),
    );
    for (const { label: name, description } of pages) {
      expect(cardFor(name)).toHaveTextContent(description!);
      expect(cardFor(name).querySelector('strong')).toBeInTheDocument();
    }
  });
});

describe('ContentIndexPage', () => {
  it('counts what each page lists', () => {
    renderPage(<ContentIndexPage counts={contentCounts} />);

    expect(cardFor('Projects')).toHaveTextContent('1,264 published');
    expect(cardFor('Projects')).toHaveTextContent('2 to moderate');
    expect(cardFor('Remakes')).toHaveTextContent('1 remake');
    expect(cardFor('Categories')).toHaveTextContent('1 category');
    expect(cardFor('Map pins')).toHaveTextContent('9 pins');
  });

  it('leaves out moderation when nothing is waiting', () => {
    renderPage(<ContentIndexPage counts={{ ...contentCounts, projectsToModerate: 0 }} />);

    expect(screen.queryByText(/to moderate/)).not.toBeInTheDocument();
  });

  it('puts categories and tags in their own group', () => {
    renderPage(<ContentIndexPage counts={contentCounts} />);

    const group = screen.getByRole('region', { name: "How it's sorted" });
    const links = within(group).getAllByRole('link');

    expect(links.map((link) => link.textContent)).toEqual(['Categories', 'Tags']);
  });
});

describe('ActivityIndexPage', () => {
  it('shows what happened and how much of it was opened', () => {
    renderPage(<ActivityIndexPage counts={activityCounts} />);

    expect(cardFor('Messages')).toHaveTextContent('3 sent');
    expect(cardFor('Notifications')).toHaveTextContent('20 sent8 read');
    expect(cardFor('Emails')).toHaveTextContent('14 sent6 opened');
    expect(cardFor('Shares')).toHaveTextContent('1 share11 opened');
  });
});

describe('SettingsIndexPage', () => {
  it("shows what's set now", () => {
    renderPage(<SettingsIndexPage settings={settings} />);

    expect(cardFor('Colour theme')).toHaveTextContent('Primary: #fee77b');
    expect(cardFor('Banner')).toHaveTextContent('OnThe academy is open');
    expect(cardFor('News CTA')).not.toHaveTextContent('Not set yet');
    expect(cardFor('Welcome email')).toHaveTextContent('Not set yet');
    expect(cardFor('Grow')).toHaveTextContent('4 of 6 photos');
  });

  it('says when the banner is off', () => {
    renderPage(<SettingsIndexPage settings={{ ...settings, bannerText: null }} />);

    expect(cardFor('Banner')).toHaveTextContent('Off');
  });
});
