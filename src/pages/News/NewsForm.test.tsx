import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { isWarnedOnClosingTab } from 'src/test/utils/closeTab';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewsForm } from './NewsForm';

const deleteNews = vi.hoisted(() => vi.fn());

vi.mock('src/services/newsService', () => ({ newsService: { deleteNews } }));

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({ profile: null, isUserAuthorized: () => false }),
}));

const renderForm = () =>
  render(
    <ThemeProvider theme={theme}>
      <RouterProvider
        router={createMemoryRouter([
          { path: '/', element: <NewsForm id={1} formAction="edit" formData={{ title: 'Old news' } as any} /> },
        ])}
      />
    </ThemeProvider>,
  );

const deleteAfterEditing = async () => {
  await userEvent.type(screen.getByDisplayValue('Old news'), ' again');
  expect(isWarnedOnClosingTab()).toBe(true);

  await userEvent.click(screen.getByText('Delete this news post'));
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Delete action' }));
};

describe('NewsForm', () => {
  beforeEach(() => {
    deleteNews.mockReset();
    renderForm();
  });

  it('does not warn about unsaved changes while deleting', async () => {
    deleteNews.mockReturnValue(new Promise(() => {}));

    await deleteAfterEditing();

    await waitFor(() => expect(deleteNews).toHaveBeenCalled());
    expect(isWarnedOnClosingTab()).toBe(false);
  });

  it('warns again when deleting fails', async () => {
    deleteNews.mockRejectedValue(new Error('Not deleted'));

    await deleteAfterEditing();

    await waitFor(() => expect(isWarnedOnClosingTab()).toBe(true));
  });
});
