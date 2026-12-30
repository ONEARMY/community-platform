import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { isWarnedOnClosingTab } from 'src/test/utils/closeTab';
import { describe, expect, it } from 'vitest';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

const renderDialog = (hasChanges: boolean) =>
  render(
    <RouterProvider
      router={createMemoryRouter([
        { path: '/', element: <UnsavedChangesDialog hasChanges={hasChanges} /> },
      ])}
    />,
  );

describe('UnsavedChangesDialog', () => {
  it('warns before closing the tab with unsaved changes', () => {
    renderDialog(true);

    expect(isWarnedOnClosingTab()).toBe(true);
  });

  it('lets the tab close when everything is saved', () => {
    renderDialog(false);

    expect(isWarnedOnClosingTab()).toBe(false);
  });
});
