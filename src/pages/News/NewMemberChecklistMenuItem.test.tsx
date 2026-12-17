import '@testing-library/jest-dom/vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checklist } from './labels';
import { NewMemberChecklist } from './NewMemberChecklist';
import { NewMemberChecklistMenuItem } from './NewMemberChecklistMenuItem';
import { resetNewMemberChecklist } from './useNewMemberChecklist';

const mocks = vi.hoisted(() => ({
  profile: undefined as unknown,
  isComplete: false as boolean | null,
  service: { get: vi.fn(), complete: vi.fn(), undo: vi.fn() },
}));

vi.mock('src/services/newMemberChecklistService', () => ({
  newMemberChecklistService: mocks.service,
}));

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({
    profile: mocks.profile,
    isComplete: mocks.isComplete,
  }),
}));

const renderMenuItem = (onClose = vi.fn()) => {
  const router = createMemoryRouter([
    {
      path: '*',
      element: (
        <>
          <NewMemberChecklistMenuItem onClose={onClose} />
          <NewMemberChecklist />
        </>
      ),
    },
  ]);
  return render(<RouterProvider router={router} />);
};

describe('NewMemberChecklistMenuItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetNewMemberChecklist();
    mocks.profile = FactoryUser({ id: 7 });
    mocks.isComplete = false;
    mocks.service.get.mockResolvedValue([]);
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false })),
    );
  });

  it('is hidden for logged out visitors', () => {
    mocks.profile = undefined;
    const { queryByText } = renderMenuItem();

    expect(queryByText('Get started')).not.toBeInTheDocument();
  });

  it('is hidden for organisation profiles', () => {
    const profile = FactoryUser({ id: 7 });
    mocks.profile = { ...profile, type: { ...profile.type, isSpace: true } };
    const { queryByText } = renderMenuItem();

    expect(queryByText('Get started')).not.toBeInTheDocument();
  });

  it('shows progress and links to the news page', async () => {
    const { findByText, getByRole } = renderMenuItem();

    expect(await findByText('1 of 3 done')).toBeInTheDocument();
    expect(getByRole('link', { name: /Get started/ })).toHaveAttribute('href', '/news');
  });

  it('counts the profile step once it is complete', async () => {
    mocks.isComplete = true;
    const { findByText } = renderMenuItem();

    expect(await findByText('2 of 3 done')).toBeInTheDocument();
  });

  it('is hidden once every step is done', async () => {
    mocks.isComplete = true;
    mocks.service.get.mockResolvedValue(['download_app']);
    const { queryByText } = renderMenuItem();

    await waitFor(() => expect(mocks.service.get).toHaveBeenCalled());
    await Promise.resolve();
    expect(queryByText('Get started')).not.toBeInTheDocument();
  });

  it('brings back a dismissed checklist and closes the menu', async () => {
    mocks.service.get.mockResolvedValue(['dismissed']);
    const onClose = vi.fn();
    const { findByText, getByText, queryByText } = renderMenuItem(onClose);

    fireEvent.click(await findByText('Get started'));

    expect(getByText(checklist.title)).toBeInTheDocument();
    expect(mocks.service.undo).toHaveBeenCalledWith('dismissed');
    expect(onClose).toHaveBeenCalled();
    expect(queryByText('1 of 3 done')).toBeInTheDocument();
  });
});
