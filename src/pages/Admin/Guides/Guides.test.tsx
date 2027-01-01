import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { GuidePage } from './GuidePage';
import { GuidesPage } from './GuidesPage';
import { ADMIN_GUIDES, getGuideHref } from './guides';

describe('GuidesPage', () => {
  it('links to every guide', () => {
    render(
      <MemoryRouter>
        <GuidesPage />
      </MemoryRouter>,
    );

    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(hrefs.sort()).toEqual(ADMIN_GUIDES.map(({ slug }) => getGuideHref(slug)).sort());
  });

  it('shows the guides in their reading groups', () => {
    render(
      <MemoryRouter>
        <GuidesPage />
      </MemoryRouter>,
    );

    const groups = screen.getAllByRole('region');
    expect(groups.map((group) => within(group).getByRole('heading').textContent)).toEqual([
      'Start here',
      'How to',
      'Good to know',
    ]);
    const guideTitles = groups.map((group) =>
      within(group).getAllByRole('link').map((link) => link.textContent),
    );
    expect(guideTitles).toEqual([
      ['Who can do what', 'Handle with care', 'Not in the app yet'],
      ['Reviewing organisations', 'Badges', 'Exporting user data'],
      ['Audience segments', 'Emails we send', 'Our design guide'],
    ]);
  });
});

describe('GuidePage', () => {
  it.each(ADMIN_GUIDES)('shows $title', (guide) => {
    render(
      <MemoryRouter>
        <GuidePage guide={guide} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: guide.title })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThan(1);
  });

  it('opens the design guide in a new tab and says so', () => {
    const guide = ADMIN_GUIDES.find(({ slug }) => slug === 'our-design-guide');

    render(
      <MemoryRouter>
        <GuidePage guide={guide!} />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'The design guide (opens in a new tab)' });
    expect(link).toHaveAttribute('href', 'https://storybook.onearmy.earth');
    expect(link).toHaveAttribute('target', '_blank');
  });
});
