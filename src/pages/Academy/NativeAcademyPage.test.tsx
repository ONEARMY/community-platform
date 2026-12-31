import '@testing-library/jest-dom/vitest';
import { render, screen, within } from '@testing-library/react';
import type { AcademyMenuLink } from 'oa-shared';
import type { Edit } from 'src/pages/common/AdminBox/LastEdited';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { contentLabels } from 'src/pages/common/labels';
import { NativeAcademyPage } from './NativeAcademyPage';

const link = (page_id: number, level: number, name: string): AcademyMenuLink => ({
  page_id,
  level,
  name,
  slug: name.toLowerCase(),
});

const menu = [
  link(1, 1, 'Intro'),
  link(2, 1, 'Build'),
  link(3, 2, 'Shredder'),
  link(4, 3, 'Blades'),
  link(5, 2, 'Extrusion'),
  link(6, 1, 'Collect'),
];

const renderPage = (id: number | null, isDraft = false, lastEdit: Edit | null = null) =>
  render(
    <MemoryRouter>
      <NativeAcademyPage
        menu={menu}
        page={id === null ? null : { id, title: 'A page', bodyHtml: '<p>Hello</p>', isDraft, lastEdit }}
      />
    </MemoryRouter>,
  );

const getLinks = () =>
  within(screen.getByRole('navigation', { name: 'Academy' }))
    .getAllByRole('link', { hidden: true })
    .map((item) => item.textContent);

describe('NativeAcademyPage', () => {
  it('only opens the section being read', () => {
    renderPage(1);

    expect(getLinks()).toEqual(['Intro', 'Build', 'Collect']);
  });

  it('shows the pages next to and inside the open page', () => {
    renderPage(3);

    expect(getLinks()).toEqual(['Intro', 'Build', 'Shredder', 'Blades', 'Extrusion', 'Collect']);
    expect(screen.getByRole('link', { name: 'Shredder' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Shredder' })).toHaveAttribute(
      'href',
      '/academy-v2/shredder',
    );
  });

  it('shows the top of the menu for a page that is not in it', () => {
    renderPage(99, true);

    expect(getLinks()).toEqual(['Intro', 'Build', 'Collect']);
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('shows admins who edited the page last, with a link to edit it', () => {
    renderPage(3, false, {
      at: new Date().toISOString(),
      by: { username: 'dave', displayName: 'Dave Hakkens' },
    });

    const box = within(screen.getByRole('complementary', { name: 'Admin' }));

    expect(box.getByText(/by Dave Hakkens/)).toBeInTheDocument();
    expect(box.getByRole('button', { name: contentLabels.edit })).toHaveAttribute(
      'href',
      '/admin/academy?page=3',
    );
  });

  it('has no admin box for other readers', () => {
    renderPage(3);

    expect(screen.queryByRole('complementary', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('says when there is nothing to read yet', () => {
    renderPage(null);

    expect(screen.getByText('No Academy content yet')).toBeInTheDocument();
  });
});
