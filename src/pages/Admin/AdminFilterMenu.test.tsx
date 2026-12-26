import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { parseStates } from 'src/utils/contentState';
import { describe, expect, it } from 'vitest';
import { AdminFilterMenu } from './AdminFilterMenu';
import { contentStateFilter } from './contentStateFilter';
import { moderationFilter } from './ModerationFilter';

function Page() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  return (
    <>
      <AdminFilterMenu
        id="test"
        filters={[contentStateFilter(parseStates(params)), moderationFilter('all')]}
        shownCount={8}
        totalCount={13}
      />
      <output>{location.search}</output>
    </>
  );
}

const renderMenu = (url = '/admin/news') => {
  const router = createMemoryRouter([{ path: '/admin/news', element: <Page /> }], {
    initialEntries: [url],
  });
  render(<RouterProvider router={router} />);
  return router;
};

describe('AdminFilterMenu', () => {
  it('shows the default filter and how many items it hides', () => {
    renderMenu();

    expect(screen.getByText('State: Published')).toBeInTheDocument();
    expect(screen.getByText('8 of 13')).toBeInTheDocument();
  });

  it('adds a state to the URL and goes back to the first page', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?page=3');

    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(await screen.findByRole('checkbox', { name: 'Draft' }));

    expect(screen.getByRole('status')).toHaveTextContent('?state=published%2Cdraft');
    expect(screen.getByText('State: Published, Draft')).toBeInTheDocument();
  });

  it('shows everything when the chip is removed', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole('button', { name: 'Remove State: Published' }));

    expect(screen.getByRole('status')).toHaveTextContent('?state=all');
    expect(screen.queryByText(/^State:/)).not.toBeInTheDocument();
  });

  it('resets to the default filter', async () => {
    const user = userEvent.setup();
    renderMenu('/admin/news?state=draft,deleted&page=2');

    await user.click(screen.getByRole('button', { name: 'Filter' }));
    await user.click(await screen.findByRole('button', { name: 'Reset to default' }));

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByText('State: Published')).toBeInTheDocument();
  });

  it('keeps at least one state chosen', async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole('button', { name: 'Filter' }));

    expect(await screen.findByRole('checkbox', { name: 'Published' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Reset to default' })).toBeDisabled();
  });
});
