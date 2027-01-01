import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { AcademyMenuLink } from 'oa-shared';
import { createRoutesStub, useParams } from 'react-router';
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

const getPageAt = (slug?: string) => ({
  id: menu.find((item) => item.slug === slug)?.page_id ?? 99,
  title: 'A page',
  bodyHtml: '<p>Hello</p>',
  isDraft: slug === 'draft',
});

const renderPage = (slug: string | null) => {
  const Stub = createRoutesStub([
    {
      path: '/academy-v2/*',
      Component: () => {
        const params = useParams();

        return (
          <NativeAcademyPage menu={menu} page={slug === null ? null : getPageAt(params['*'])} />
        );
      },
    },
  ]);

  return render(<Stub initialEntries={[`/academy-v2/${slug ?? ''}`]} />);
};

const getMenu = () => within(screen.getAllByRole('navigation', { name: 'Academy' })[0]);

const getLinks = () =>
  getMenu()
    .getAllByRole('link')
    .map((item) => item.textContent);

const getPageLink = (name: string) =>
  within(screen.getByRole('navigation', { name: 'Previous and next pages' })).queryByRole('link', {
    name,
  });

describe('NativeAcademyPage', () => {
  it('only opens the section being read', () => {
    renderPage('intro');

    expect(getLinks()).toEqual(['Intro', 'Build', 'Collect']);
  });

  it('shows the pages next to and inside the open page', () => {
    renderPage('shredder');

    expect(getLinks()).toEqual(['Intro', 'Build', 'Shredder', 'Blades', 'Extrusion', 'Collect']);
    expect(getMenu().getByRole('link', { name: 'Shredder' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(getMenu().getByRole('link', { name: 'Shredder' })).toHaveAttribute(
      'href',
      '/academy-v2/shredder',
    );
  });

  it('opens and closes a section without leaving the page', async () => {
    renderPage('intro');
    const toggle = getMenu().getByRole('button', { name: 'Pages inside Build' });

    fireEvent.click(toggle);
    expect(getLinks()).toEqual(['Intro', 'Build', 'Shredder', 'Extrusion', 'Collect']);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(getMenu().getByRole('link', { name: 'Intro' })).toHaveAttribute('aria-current', 'page');

    fireEvent.click(toggle);
    await waitFor(() => expect(getLinks()).toEqual(['Intro', 'Build', 'Collect']));
  });

  it('keeps the phone menu open for a page with subpages, and closes it for the others', async () => {
    renderPage('intro');
    fireEvent.click(screen.getByRole('button', { name: 'Intro All pages' }));
    const phoneMenu = within(await screen.findByRole('dialog'));

    fireEvent.click(phoneMenu.getByRole('link', { name: 'Build' }));
    fireEvent.click(await phoneMenu.findByRole('link', { name: 'Extrusion' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes the phone menu without leaving the page', async () => {
    renderPage('blades');
    fireEvent.click(screen.getByRole('button', { name: 'Build All pages' }));
    const phoneMenu = within(await screen.findByRole('dialog', { name: 'Academy menu' }));
    expect(phoneMenu.getByRole('link', { name: 'Blades' })).toHaveAttribute('aria-current', 'page');

    fireEvent.click(phoneMenu.getByRole('button', { name: 'Academy menu Close' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Build All pages' })).toBeInTheDocument();
  });

  it('links to the pages before and after, in menu order', () => {
    renderPage('blades');

    expect(getPageLink('Previous Shredder')).toHaveAttribute('href', '/academy-v2/shredder');
    expect(getPageLink('Next Extrusion')).toHaveAttribute('href', '/academy-v2/extrusion');
  });

  it('has no previous link on the first page and no next link on the last', () => {
    const { unmount } = renderPage('intro');
    expect(getPageLink('Next Build')).toBeInTheDocument();
    expect(screen.queryByText('Previous')).not.toBeInTheDocument();
    unmount();

    renderPage('collect');
    expect(getPageLink('Previous Extrusion')).toBeInTheDocument();
    expect(screen.queryByText('Next')).not.toBeInTheDocument();
  });

  it('shows only the top of the menu for a page that is not in it', () => {
    renderPage('draft');

    expect(getLinks()).toEqual(['Intro', 'Build', 'Collect']);
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Previous and next pages' }),
    ).not.toBeInTheDocument();
  });

  it('says when there is nothing to read yet', () => {
    renderPage(null);

    expect(screen.getByText('No Academy content yet')).toBeInTheDocument();
  });
});
