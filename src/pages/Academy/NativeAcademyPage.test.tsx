import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import type { AcademyMenuLink } from 'oa-shared';
import { MemoryRouter, useLocation } from 'react-router';
import { addHeadingLinks } from 'src/utils/headingLinks';
import { describe, expect, it } from 'vitest';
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

const CurrentHash = () => <output>{useLocation().hash}</output>;

const bodyHtml = addHeadingLinks('<h2>Safety</h2><p>Hello</p>', 'A page');

const renderPage = (id: number | null, isDraft = false) =>
  render(
    <MemoryRouter>
      <NativeAcademyPage
        menu={menu}
        page={id === null ? null : { id, title: 'A page', bodyHtml, isDraft }}
      />
      <CurrentHash />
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

  it('links the title and every heading to its place on the page', () => {
    renderPage(1);

    fireEvent.click(screen.getByRole('link', { name: 'Link to Safety' }));
    expect(screen.getByRole('status')).toHaveTextContent('#safety');
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'safety');

    fireEvent.click(screen.getByRole('link', { name: 'Link to A page' }));
    expect(screen.getByRole('status')).toHaveTextContent('#a-page');
    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('id', 'a-page');
  });

  it('says when there is nothing to read yet', () => {
    renderPage(null);

    expect(screen.getByText('No Academy content yet')).toBeInTheDocument();
  });
});
