import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { isWarnedOnClosingTab } from 'src/test/utils/closeTab';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResearchUpdateForm } from './ResearchUpdateForm';

const deleteUpdate = vi.hoisted(() => vi.fn());

vi.mock('src/pages/Research/research.service', () => ({ researchService: { deleteUpdate } }));

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({ profile: null, isUserAuthorized: () => false }),
}));

const renderForm = () =>
  render(
    <ThemeProvider theme={theme}>
      <RouterProvider
        router={createMemoryRouter([
          { path: '/', element: <ResearchUpdateForm id={1} research={{ id: 2, slug: 'research', updates: [] } as any} formData={{ title: 'First update' } as any} /> },
        ])}
      />
    </ThemeProvider>,
  );

const deleteAfterEditing = async () => {
  await userEvent.type(screen.getByDisplayValue('First update'), ' again');
  expect(isWarnedOnClosingTab()).toBe(true);

  await userEvent.click(screen.getByText('Delete this update'));
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Delete action' }));
};

describe('ResearchUpdateForm', () => {
  beforeEach(() => {
    deleteUpdate.mockReset();
    renderForm();
  });

  it('does not warn about unsaved changes while deleting', async () => {
    deleteUpdate.mockReturnValue(new Promise(() => {}));

    await deleteAfterEditing();

    await waitFor(() => expect(deleteUpdate).toHaveBeenCalled());
    expect(isWarnedOnClosingTab()).toBe(false);
  });

  it('warns again when deleting fails', async () => {
    deleteUpdate.mockRejectedValue(new Error('Not deleted'));

    await deleteAfterEditing();

    await waitFor(() => expect(isWarnedOnClosingTab()).toBe(true));
  });
});
