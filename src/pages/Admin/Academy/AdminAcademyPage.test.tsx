import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AcademyMenuItem, AcademyPageSummary } from 'oa-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminAcademyPage } from './AdminAcademyPage';
import { academyLabels } from './labels';

const mocks = vi.hoisted(() => ({
  addDraft: vi.fn(),
  savePage: vi.fn(),
  unpublishPage: vi.fn(),
  deletePage: vi.fn(),
  restorePage: vi.fn(),
  saveMenu: vi.fn(),
  navigate: vi.fn(),
  revalidate: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn(), dismiss: vi.fn(), promise: vi.fn() },
}));

vi.mock('src/services/academyService', () => ({ academyService: mocks }));
vi.mock('src/common/Toast/useToast', () => ({ useToast: () => mocks.toast }));
vi.mock('src/common/Form/UnsavedChangesDialog', () => ({ UnsavedChangesDialog: () => null }));
vi.mock('src/pages/News/FormFields/FieldRichText/FieldRichText', () => ({
  FieldRichText: () => null,
}));
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => mocks.navigate,
  useRevalidator: () => ({ revalidate: mocks.revalidate }),
  useLocation: () => ({ pathname: '/admin/academy' }),
  Link: ({ to, ...props }: any) => <a href={to} {...props} />,
}));

const MODIFIED_AT = '2026-12-23T10:00:00+00:00';

const summary = (id: number, title: string, isDraft = false): AcademyPageSummary => ({
  id,
  title,
  menuTitle: null,
  slug: title.toLowerCase(),
  isDraft,
});

const pages = [
  summary(1, 'Plastic'),
  summary(2, 'Sort'),
  summary(3, 'Shred', true),
  summary(4, 'Machines'),
  summary(5, 'Safety'),
];

const items: AcademyMenuItem[] = [
  { page_id: 1, level: 1 },
  { page_id: 2, level: 2 },
  { page_id: 3, level: 2 },
  { page_id: 4, level: 1 },
];

const renderPage = (selectedId = 1, allPages = pages, deletedPages: AcademyPageSummary[] = []) => {
  const selected = allPages.find((page) => page.id === selectedId)!;

  render(
    <AdminAcademyPage
      menu={{ items, modifiedAt: MODIFIED_AT }}
      pages={allPages}
      deletedPages={deletedPages}
      page={{
        ...selected,
        content: { type: 'doc' },
        previousSlugs: [],
        modifiedAt: MODIFIED_AT,
        modifiedBy: { username: 'dave', displayName: 'Dave' },
      }}
    />,
  );
};

const chooseAction = async (name: string, action: string) => {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${name}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: action }));
};

describe('AdminAcademyPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.saveMenu.mockResolvedValue({ items, modifiedAt: 'later' });
    mocks.addDraft.mockResolvedValue({ id: 9 });
    mocks.deletePage.mockResolvedValue({ items: [], modifiedAt: 'later' });
  });

  it('shows the menu, and the pages outside it on their own', () => {
    renderPage();

    const menu = within(screen.getByRole('list', { name: 'Menu' }));
    const outside = within(screen.getByRole('region', { name: 'Pages not in the menu' }));

    expect(menu.getByText('Sort')).toBeInTheDocument();
    expect(menu.queryByText('Safety')).not.toBeInTheDocument();
    expect(outside.getByText('Safety')).toBeInTheDocument();
  });

  it('hides and shows subpages', async () => {
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Hide pages inside Plastic' }));
    expect(screen.queryByText('Sort')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Show pages inside Plastic' }));
    expect(screen.getByText('Sort')).toBeInTheDocument();
  });

  it('saves a move and can undo it', async () => {
    renderPage();
    await chooseAction('Machines', 'Move up');

    expect(mocks.saveMenu).toHaveBeenCalledWith(
      [
        { page_id: 4, level: 1 },
        { page_id: 1, level: 1 },
        { page_id: 2, level: 2 },
        { page_id: 3, level: 2 },
      ],
      MODIFIED_AT,
    );
    await waitFor(() =>
      expect(mocks.toast.success).toHaveBeenCalledWith('Machines moved up.', expect.anything()),
    );

    await mocks.toast.success.mock.calls[0][1].actionButton.callback();
    expect(mocks.saveMenu).toHaveBeenLastCalledWith(items, 'later');
  });

  it('puts the menu back when a move could not be saved', async () => {
    mocks.saveMenu.mockRejectedValue(new Error('Someone else changed the menu'));
    renderPage();
    await chooseAction('Plastic', 'Move down');

    await waitFor(() =>
      expect(mocks.toast.error).toHaveBeenCalledWith('Someone else changed the menu'),
    );
    await waitFor(() => {
      const names = within(screen.getByRole('list', { name: 'Menu' }))
        .getAllByRole('button', { name: /^Actions for/ })
        .map((button) => button.getAttribute('aria-label'));
      expect(names[0]).toBe('Actions for Plastic');
    });
    expect(mocks.toast.success).not.toHaveBeenCalled();
  });

  it('adds a page outside the menu to the end', async () => {
    renderPage();
    await chooseAction('Safety', academyLabels.addToMenu);

    expect(mocks.saveMenu).toHaveBeenCalledWith([...items, { page_id: 5, level: 1 }], MODIFIED_AT);
  });

  it('adds a page below the selected one, and a subpage inside another', async () => {
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: academyLabels.addPage }));
    expect(mocks.addDraft).toHaveBeenLastCalledWith({ index: 3, level: 1 }, MODIFIED_AT);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith('/admin/academy?page=9'));

    await chooseAction('Sort', academyLabels.addSubpage);
    expect(mocks.addDraft).toHaveBeenLastCalledWith({ index: 2, level: 3 }, MODIFIED_AT);
  });

  it('says what happens to subpages before deleting', async () => {
    renderPage();
    await chooseAction('Plastic', academyLabels.deletePage);

    expect(await screen.findByText('Delete Plastic?')).toBeInTheDocument();
    expect(screen.getByText('Its 2 subpages move up a level: Sort and Shred.')).toBeInTheDocument();
    expect(mocks.deletePage).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId('Confirm.modal: Confirm'));
    expect(mocks.deletePage).toHaveBeenCalledWith(1);
  });

  it('opens a page from the menu', async () => {
    renderPage();
    await userEvent.click(screen.getByText('Sort'));

    expect(mocks.navigate).toHaveBeenCalledWith('/admin/academy?page=2');
  });

  it('only offers a draft for pages that were never published', () => {
    renderPage(3);

    expect(screen.getByRole('button', { name: 'Save draft' })).toBeInTheDocument();
    expect(screen.getByText('Academy › Plastic')).toBeInTheDocument();
    expect(screen.getByText('Only admins can see this page.')).toBeInTheDocument();
  });

  it('publishes edits to a published page', async () => {
    mocks.savePage.mockResolvedValue({ id: 4, slug: 'machines', modifiedAt: 'later' });
    renderPage(4);

    expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Publish changes' })).toBeDisabled();

    await userEvent.type(screen.getByLabelText('Name in the menu'), 'Tools');
    expect(screen.getByText('Not saved yet.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Publish changes' }));

    expect(mocks.savePage).toHaveBeenCalledWith(4, {
      title: 'Machines',
      menuTitle: 'Tools',
      slug: 'machines',
      content: { type: 'doc' },
      isDraft: false,
      modifiedAt: MODIFIED_AT,
    });
  });

  it('saves again over its own last save', async () => {
    mocks.savePage.mockResolvedValue({ id: 4, slug: 'machines', modifiedAt: 'later' });
    mocks.toast.promise.mockImplementation((promise, { success }) => promise.then(success));
    renderPage(4);

    for (const letter of ['a', 'b']) {
      await userEvent.type(screen.getByLabelText('Name in the menu'), letter);
      await userEvent.click(screen.getByRole('button', { name: 'Publish changes' }));
      await waitFor(() => expect(screen.queryByText('Not saved yet.')).not.toBeInTheDocument());
    }

    expect(mocks.savePage.mock.calls.map(([, form]) => form.modifiedAt)).toEqual([
      MODIFIED_AT,
      'later',
    ]);
  });

  it('keeps the changes when the page changed in the meantime', async () => {
    mocks.savePage.mockRejectedValue(new Error('This page changed'));
    mocks.toast.promise.mockImplementation((promise, { error }) => promise.catch(error));
    renderPage(4);

    await userEvent.type(screen.getByLabelText('Name in the menu'), 'Tools');
    await userEvent.click(screen.getByRole('button', { name: 'Publish changes' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Publish changes' })).toBeEnabled(),
    );
    expect(screen.getByLabelText('Name in the menu')).toHaveValue('Tools');
    expect(screen.getByText('Not saved yet.')).toBeInTheDocument();
  });

  it('says who edited the page last', () => {
    renderPage();

    expect(screen.getByText(/by Dave/)).toBeInTheDocument();
  });

  it('restores a deleted page', async () => {
    renderPage(1, pages, [summary(8, 'Moulds')]);

    await userEvent.click(screen.getByRole('button', { name: 'Deleted pages (1)' }));
    await userEvent.click(screen.getByRole('button', { name: `${academyLabels.restore} Moulds` }));

    expect(mocks.restorePage).toHaveBeenCalledWith(8);
    await waitFor(() =>
      expect(mocks.toast.success).toHaveBeenCalledWith("Moulds restored. It's not in the menu yet."),
    );
    expect(mocks.revalidate).toHaveBeenCalled();
  });

  it('says when a draft above hides a published page from the menu', () => {
    renderPage(2, pages.map((page) => ({ ...page, isDraft: page.id === 1 })));

    expect(
      screen.getByText(/Readers can't see it in the menu until Plastic is published./),
    ).toBeInTheDocument();
  });

  it('asks before unpublishing, and says what happens to subpages', async () => {
    mocks.unpublishPage.mockResolvedValue({ id: 1, slug: 'plastic', modifiedAt: 'later' });
    renderPage(1);

    await userEvent.click(screen.getByRole('button', { name: academyLabels.unpublish }));
    expect(await screen.findByText('Unpublish Plastic?')).toBeInTheDocument();
    expect(screen.getByText(/subpages leave the readers' menu too/)).toBeInTheDocument();
    expect(mocks.unpublishPage).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId('Confirm.modal: Confirm'));
    expect(mocks.unpublishPage).toHaveBeenCalledWith(1, MODIFIED_AT);
  });

  it('cannot unpublish a draft', () => {
    renderPage(3);

    expect(
      screen.queryByRole('button', { name: academyLabels.unpublish }),
    ).not.toBeInTheDocument();
  });

  it('asks for a title before publishing', async () => {
    renderPage(3);

    await userEvent.clear(screen.getByLabelText('Title'));
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }));

    expect(screen.getByText('Add a title to publish this page')).toBeInTheDocument();
    expect(mocks.savePage).not.toHaveBeenCalled();
  });

  it('invites admins to add the first page', () => {
    render(
      <AdminAcademyPage menu={{ items: [], modifiedAt: MODIFIED_AT }} pages={[]} deletedPages={[]} page={null} />,
    );

    expect(screen.getByText('No pages yet. Add the first one!')).toBeInTheDocument();
  });
});
