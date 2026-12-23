import '@testing-library/jest-dom/vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checklist } from './labels';
import { NewMemberChecklistMenuItem } from './NewMemberChecklistMenuItem';
import { resetNewMemberChecklist } from './useNewMemberChecklist';

const mocks = vi.hoisted(() => ({
  profile: undefined as unknown,
  isComplete: false as boolean | null,
  service: { get: vi.fn(), complete: vi.fn() },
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
      element: <NewMemberChecklistMenuItem onClose={onClose} />,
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

    expect(queryByText(checklist.title)).not.toBeInTheDocument();
  });

  it('is hidden for organisation profiles', () => {
    const profile = FactoryUser({ id: 7 });
    mocks.profile = { ...profile, type: { ...profile.type, isSpace: true } };
    const { queryByText } = renderMenuItem();

    expect(queryByText(checklist.title)).not.toBeInTheDocument();
  });

  it('shows the next step and links to it', async () => {
    const { findByText, getByRole } = renderMenuItem();

    expect(
      await findByText(`${checklist.nextStep}: ${checklist.actions.completeProfile}`),
    ).toBeInTheDocument();
    expect(getByRole('link', { name: new RegExp(checklist.title) })).toHaveAttribute(
      'href',
      '/settings',
    );
  });

  it('moves to the next step once the profile is complete', async () => {
    mocks.isComplete = true;
    const { findByText, getByRole } = renderMenuItem();

    expect(
      await findByText(`${checklist.nextStep}: ${checklist.actions.shareCommunity}`),
    ).toBeInTheDocument();
    expect(getByRole('link')).toHaveAttribute('href', '/grow');
  });

  it('links to the news page for the download step, which opens from the checklist', async () => {
    mocks.isComplete = true;
    mocks.service.get.mockResolvedValue(['share_community']);
    const { findByText, getByRole } = renderMenuItem();

    expect(
      await findByText(`${checklist.nextStep}: ${checklist.actions.downloadApp}`),
    ).toBeInTheDocument();
    expect(getByRole('link')).toHaveAttribute('href', '/news');
  });

  it('is hidden once every step is done', async () => {
    mocks.isComplete = true;
    mocks.service.get.mockResolvedValue(['share_community', 'download_app']);
    const { queryByText } = renderMenuItem();

    await waitFor(() => expect(mocks.service.get).toHaveBeenCalled());
    await Promise.resolve();
    expect(queryByText(checklist.title)).not.toBeInTheDocument();
  });

  it('is hidden once the checklist is marked complete', async () => {
    mocks.service.get.mockResolvedValue(['dismissed']);
    const { queryByText } = renderMenuItem();

    await waitFor(() => expect(mocks.service.get).toHaveBeenCalled());
    await Promise.resolve();
    expect(queryByText(checklist.title)).not.toBeInTheDocument();
  });

  it('closes the menu when clicked', async () => {
    const onClose = vi.fn();
    const { findByText } = renderMenuItem(onClose);

    fireEvent.click(await findByText(checklist.title));

    expect(onClose).toHaveBeenCalled();
  });
});
