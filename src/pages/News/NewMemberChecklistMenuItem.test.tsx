import '@testing-library/jest-dom/vitest';
import { fireEvent, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checklist } from './labels';
import { NewMemberChecklist } from './NewMemberChecklist';
import { NewMemberChecklistMenuItem } from './NewMemberChecklistMenuItem';

const mocks = vi.hoisted(() => ({
  profile: undefined as unknown,
  isComplete: false as boolean | null,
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
    localStorage.clear();
    mocks.profile = FactoryUser({ id: 7 });
    mocks.isComplete = false;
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

  it('shows progress and links to the news page', () => {
    const { getByRole, getByText } = renderMenuItem();

    expect(getByText('1 of 2 done')).toBeInTheDocument();
    expect(getByRole('link', { name: /Get started/ })).toHaveAttribute('href', '/news');
  });

  it('shows all steps done once the profile is complete', () => {
    mocks.isComplete = true;
    const { getByText } = renderMenuItem();

    expect(getByText('2 of 2 done')).toBeInTheDocument();
  });

  it('brings back a dismissed checklist and closes the menu', () => {
    localStorage.setItem('newMemberChecklistDismissed_7', 'true');
    const onClose = vi.fn();
    const { getByText, queryByText } = renderMenuItem(onClose);

    expect(queryByText(checklist.title)).not.toBeInTheDocument();

    fireEvent.click(getByText('Get started'));

    expect(getByText(checklist.title)).toBeInTheDocument();
    expect(localStorage.getItem('newMemberChecklistDismissed_7')).toBeNull();
    expect(onClose).toHaveBeenCalled();
  });
});
