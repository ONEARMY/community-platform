import { describe, expect, it } from 'vitest';
import { ADMIN_NAVIGATION, ADMIN_SECTIONS, findAdminPage, getAdminTitle } from './adminSections';
import { isNavEntryActive } from 'src/pages/PageList';
import { adminLabels } from './labels';

const ROUTES_WITHOUT_A_PAGE = ['/admin/_index', '/admin/guides/_index', '/admin/guides/$slug'];

const routePaths = Object.keys(import.meta.glob('/src/routes/_.admin.*.tsx'))
  .map((file) => file.replace('/src/routes/_.', '/').replace('.tsx', '').replaceAll('.', '/'))
  .filter((path) => !ROUTES_WITHOUT_A_PAGE.includes(path))
  .map((path) => path.replace('/_index', ''));

const pageHrefs = ADMIN_SECTIONS.flatMap(({ pages }) => pages.map(({ href }) => href));

describe('adminSections', () => {
  it('has the sections in order', () => {
    expect(ADMIN_SECTIONS.map(({ label }) => label)).toEqual([
      'Audience',
      'Content',
      'Academy',
      'Activity',
      'Settings',
      adminLabels.guides,
    ]);
  });

  it.each(routePaths)('puts %s in a section', (path) => {
    expect(pageHrefs).toContain(path);
  });

  it('lists each page once', () => {
    expect(new Set(pageHrefs).size).toBe(pageHrefs.length);
  });

  it('gives every page an icon', () => {
    for (const section of ADMIN_SECTIONS) {
      for (const page of section.pages) {
        expect(page.icon).toBeDefined();
      }
    }
  });

  it('reuses the page icon for matching guides', () => {
    expect(findAdminPage('/admin/guides/reviewing-organisations')?.page.icon).toBe(
      findAdminPage('/admin/organisations')?.page.icon,
    );
    expect(findAdminPage('/admin/guides/audience-segments')?.page.icon).toBe(
      findAdminPage('/admin/audience')?.page.icon,
    );
    expect(findAdminPage('/admin/guides/badges')?.page.icon).toBe(
      findAdminPage('/admin/badges')?.page.icon,
    );
    expect(findAdminPage('/admin/guides/exporting-user-data')?.page.icon).toBe(
      findAdminPage('/admin/users/export')?.page.icon,
    );
  });

  it('starts the menu with Home and puts a divider before the guides', () => {
    expect(ADMIN_NAVIGATION[0]).toMatchObject({ leaf: { title: 'Home', path: '/admin' } });
    expect(ADMIN_NAVIGATION.map(({ kind }) => kind)).toEqual([
      'leaf',
      'leaf',
      'leaf',
      'leaf',
      'leaf',
      'leaf',
      'divider',
      'leaf',
    ]);
  });
});

describe('ADMIN_NAVIGATION', () => {
  const activeTitles = (pathname: string) =>
    ADMIN_NAVIGATION.flatMap((entry) =>
      entry.kind === 'leaf' && isNavEntryActive(entry, pathname) ? [entry.leaf.title] : [],
    );

  it.each([
    ['Content', '/admin/content'],
    ['Activity', '/admin/activity'],
    ['Settings', '/admin/settings'],
  ])('opens %s on its own index', (title, path) => {
    expect(ADMIN_NAVIGATION).toContainEqual(
      expect.objectContaining({ leaf: expect.objectContaining({ title, path }) }),
    );
    expect(activeTitles(path)).toEqual([title]);
  });

  it('marks one section for every page', () => {
    for (const { label, pages } of ADMIN_SECTIONS) {
      for (const { href } of pages) {
        expect(activeTitles(href)).toEqual([label]);
      }
    }
  });
});

describe('findAdminPage', () => {
  it('finds the index of a section on its own path only', () => {
    expect(findAdminPage('/admin/settings')?.page.label).toBe('Overview');
    expect(findAdminPage('/admin/settings/unknown')).toBeUndefined();
    expect(findAdminPage('/admin/settings/impact')?.section.label).toBe('Audience');
  });

  it('finds the section a page belongs to', () => {
    const current = findAdminPage('/admin/settings/welcome-email');

    expect(current?.section.label).toBe('Settings');
    expect(current?.page.label).toBe('Welcome email');
  });

  it('prefers a guide over the list of guides', () => {
    expect(findAdminPage('/admin/guides/badges')?.page.label).toBe('Badges');
    expect(findAdminPage('/admin/guides')?.page.label).toBe('All guides');
  });

  it('finds nothing for the admin home page', () => {
    expect(findAdminPage('/admin')).toBeUndefined();
  });
});

describe('getAdminTitle', () => {
  it('names the page and the admin area', () => {
    expect(getAdminTitle('/admin/research')).toBe('Research - Admin');
    expect(getAdminTitle('/admin/guides/badges')).toBe('Guide: Badges - Admin');
  });

  it('gives every page its own title', () => {
    const titles = ['/admin', ...pageHrefs].map(getAdminTitle);

    expect(new Set(titles).size).toBe(titles.length);
  });
});
