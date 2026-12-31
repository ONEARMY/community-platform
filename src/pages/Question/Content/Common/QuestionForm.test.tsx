import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@theme-ui/core';
import { theme } from 'oa-themes';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { isWarnedOnClosingTab } from 'src/test/utils/closeTab';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QuestionForm } from './QuestionForm';

const deleteQuestion = vi.hoisted(() => vi.fn());

vi.mock('src/services/questionService', () => ({ questionService: { deleteQuestion } }));

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({ profile: null, isUserAuthorized: () => false }),
}));

const renderForm = () =>
  render(
    <ThemeProvider theme={theme}>
      <RouterProvider
        router={createMemoryRouter([
          { path: '/', element: <QuestionForm id={1} formAction="edit" formData={{ title: 'How to sort?' } as any} /> },
        ])}
      />
    </ThemeProvider>,
  );

const deleteAfterEditing = async () => {
  await userEvent.type(screen.getByDisplayValue('How to sort?'), ' again');
  expect(isWarnedOnClosingTab()).toBe(true);

  await userEvent.click(screen.getByText('Delete this question'));
  await userEvent.click(screen.getByRole('button', { name: 'Confirm Delete action' }));
};

describe('QuestionForm', () => {
  beforeEach(() => {
    deleteQuestion.mockReset();
    renderForm();
  });

  it('does not warn about unsaved changes while deleting', async () => {
    deleteQuestion.mockReturnValue(new Promise(() => {}));

    await deleteAfterEditing();

    await waitFor(() => expect(deleteQuestion).toHaveBeenCalled());
    expect(isWarnedOnClosingTab()).toBe(false);
  });

  it('warns again when deleting fails', async () => {
    deleteQuestion.mockRejectedValue(new Error('Not deleted'));

    await deleteAfterEditing();

    await waitFor(() => expect(isWarnedOnClosingTab()).toBe(true));
  });
});
