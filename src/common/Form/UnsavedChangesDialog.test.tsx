import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { UnsavedChangesDialog } from './UnsavedChangesDialog';

const closeTab = (hasChanges: boolean) => {
  render(
    <RouterProvider
      router={createMemoryRouter([
        { path: '/', element: <UnsavedChangesDialog hasChanges={hasChanges} /> },
      ])}
    />,
  );
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);

  return event;
};

describe('UnsavedChangesDialog', () => {
  it('warns before closing the tab with unsaved changes', () => {
    expect(closeTab(true).defaultPrevented).toBe(true);
  });

  it('lets the tab close when everything is saved', () => {
    expect(closeTab(false).defaultPrevented).toBe(false);
  });
});
