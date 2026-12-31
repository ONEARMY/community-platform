import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { parseFilterValues, parseStates } from 'src/utils/contentState';
import { describe, expect, it } from 'vitest';
import { usePageHref } from '@/hooks/use-page-href';
import { AdminFilterMenu, AdminSearchEmpty } from './AdminFilterMenu';
import { contentStateFilter } from './contentStateFilter';
import { type ModerationStatusFilter, moderationFilter, STATUS_FILTERS } from './ModerationFilter';

function Page({ searchable = true }: { searchable?: boolean }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const getPageHref = usePageHref();
  const status = parseFilterValues(params.get('status'), STATUS_FILTERS, [
    'all',
  ])[0] as ModerationStatusFilter;

  return (
    <>
      <AdminFilterMenu
        id="test"
        filters={[contentStateFilter(parseStates(params)), moderationFilter(status)]}
        shownCount={8}
        totalCount={13}
        searchable={searchable}
      />
      <a href={getPageHref(2)}>Next page</a>
      {params.get('q') === 'draft' && params.get('state') !== 'all' && (
        <AdminSearchEmpty otherStatesCount={1}>Nothing</AdminSearchEmpty>
      )}
      <output>{location.search}</output>
    </>
  );
}

const renderMenu = (url = '/admin/news', searchable = true) => {
  const router = createMemoryRouter(
    [{ path: '/admin/news', element: <Page searchable={searchable} /> }],
    { initialEntries: [url] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

describe('AdminFilterMenu', () => {
  it('shows every filter with its current value and the count', () => {
    renderMenu();

    expect(screen.getByRole('button', { name: 'State Published' })).not.toHaveClass(
      'bg-primary-soft',
    );
    expect(screen.getByRole('combobox', { name: 'Moderation All' })).toBeInTheDocument();
    expect(screen.getByText('8 of 13')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Filter' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();
  });

  it('adds a state to the URL, highlights the filter and goes back to the first page', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?q=plastic&page=3');

    await user.click(screen.getByRole('button', { name: 'State Published' }));
    await user.click(await screen.findByRole('checkbox', { name: 'Draft' }));

    expect(screen.getByRole('status')).toHaveTextContent('?q=plastic&state=published%2Cdraft');
    expect(screen.getByRole('button', { name: 'State Published, Draft' })).toHaveClass(
      'bg-primary-soft',
    );
  });

  it('shows everything when every state is ticked', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole('button', { name: 'State Published' }));
    await user.click(await screen.findByRole('checkbox', { name: 'Draft' }));
    await user.click(screen.getByRole('checkbox', { name: 'Deleted' }));

    expect(screen.getByRole('status')).toHaveTextContent('?state=all');
    expect(
      screen.getByRole('button', { name: 'State Published, Draft, Deleted' }),
    ).toBeInTheDocument();
  });

  it('changes a single-choice filter with the keyboard', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?q=plastic&page=2');

    screen.getByRole('combobox', { name: 'Moderation All' }).focus();
    await user.keyboard('{Enter}');
    const option = await screen.findByRole('option', { name: 'Rejected' });
    await user.click(option);

    expect(screen.getByRole('status')).toHaveTextContent('?q=plastic&status=rejected');
    expect(screen.getByRole('combobox', { name: 'Moderation Rejected' })).toHaveClass(
      'bg-primary-soft',
    );
  });

  it('resets filters and search to their defaults', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?state=draft,deleted&status=rejected&q=plastic&page=2');

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByRole('button', { name: 'State Published' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search by title or author' })).toHaveValue('');
    expect(screen.getByRole('searchbox', { name: 'Search by title or author' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();
  });

  it('keeps at least one state chosen', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole('button', { name: 'State Published' }));

    expect(await screen.findByRole('checkbox', { name: 'Published' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('searches from the keyboard, keeps the filters and returns to the first page', async () => {
    const user = userEvent.setup();
    const router = renderMenu('/admin/news?state=draft&page=3');
    const input = screen.getByRole('searchbox', { name: 'Search by title or author' });

    await user.click(input);
    await user.keyboard('  plastic  {Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('?state=draft&q=plastic');
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute(
      'href',
      '?state=draft&q=plastic&page=2',
    );

    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'bench');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByRole('status')).toHaveTextContent('?state=draft&q=bench');

    await act(async () => {
      await router.navigate(-1);
    });
    expect(screen.getByRole('searchbox')).toHaveValue('plastic');
  });

  it('shows a search from the URL and offers Reset for a search alone', () => {
    renderMenu('/admin/news?q=plastic');

    expect(screen.getByRole('searchbox')).toHaveValue('plastic');
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
  });

  it('offers matches in other states and keeps the search when showing them', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?q=draft&status=rejected');

    expect(screen.getByText('No matches in this state.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show 1 in other states' }));

    expect(screen.getByRole('status')).toHaveTextContent('?q=draft&status=rejected&state=all');
    expect(screen.queryByText('No matches in this state.')).not.toBeInTheDocument();
  });

  it('leaves out search and Reset for an unrelated query on pages without search', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?q=plastic', false);

    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'State Published' }));
    await user.click(await screen.findByRole('checkbox', { name: 'Draft' }));
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(screen.getByRole('status')).toHaveTextContent('?q=plastic');
    expect(screen.getByRole('button', { name: 'State Published' })).toHaveFocus();
  });
});
