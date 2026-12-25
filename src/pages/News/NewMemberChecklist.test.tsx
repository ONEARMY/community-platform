import '@testing-library/jest-dom/vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { TenantContext, type TenantSettingsContext } from 'src/pages/common/TenantContext';
import { FactoryUser } from 'src/test/factories/User';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checklist } from './labels';
import { NewMemberChecklist } from './NewMemberChecklist';
import { markAppDownloaded, resetNewMemberChecklist } from './useNewMemberChecklist';

const mocks = vi.hoisted(() => ({
  profile: undefined as unknown,
  isComplete: false as boolean | null,
  isRunningAsApp: false,
  service: { get: vi.fn(), complete: vi.fn() },
}));

vi.mock('@/utils/fireConfetti', () => ({ fireConfetti: vi.fn() }));

vi.mock('src/services/newMemberChecklistService', () => ({
  newMemberChecklistService: mocks.service,
}));

vi.mock('src/stores/Profile/profile.store', () => ({
  useProfileStore: () => ({
    profile: mocks.profile,
    isComplete: mocks.isComplete,
  }),
}));

const renderChecklist = () => {
  const router = createMemoryRouter([{ path: '/', element: <NewMemberChecklist /> }]);
  return render(<RouterProvider router={router} />);
};

const renderLoadedChecklist = async () => {
  const result = renderChecklist();
  await waitFor(() => expect(mocks.service.get).toHaveBeenCalled());
  await Promise.resolve();
  return result;
};

describe('NewMemberChecklist', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetNewMemberChecklist();
    mocks.profile = FactoryUser({ id: 7 });
    mocks.isComplete = false;
    mocks.isRunningAsApp = false;
    mocks.service.get.mockResolvedValue([]);
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: mocks.isRunningAsApp })),
    );
  });

  it('is hidden for logged out visitors', () => {
    mocks.profile = undefined;
    const { container } = renderChecklist();

    expect(container).toBeEmptyDOMElement();
    expect(mocks.service.get).not.toHaveBeenCalled();
  });

  it('is hidden for organisation profiles', () => {
    const profile = FactoryUser({ id: 7 });
    mocks.profile = { ...profile, type: { ...profile.type, isSpace: true } };
    const { container } = renderChecklist();

    expect(container).toBeEmptyDOMElement();
    expect(mocks.service.get).not.toHaveBeenCalled();
  });

  it('is hidden once dismissed', async () => {
    mocks.service.get.mockResolvedValue(['dismissed']);
    const { container } = await renderLoadedChecklist();

    expect(container).toBeEmptyDOMElement();
  });

  it('is hidden once every step is done', async () => {
    mocks.isComplete = true;
    mocks.service.get.mockResolvedValue(['share_community', 'download_app']);
    const { container } = await renderLoadedChecklist();

    expect(container).toBeEmptyDOMElement();
  });

  it('links to the profile settings while the profile is incomplete', async () => {
    const { findByText, getByRole, getByText, queryByText } = renderChecklist();

    expect(await findByText(checklist.title)).toBeInTheDocument();
    expect(
      getByText(`${checklist.nextStep}: ${checklist.actions.completeProfile}`),
    ).toBeInTheDocument();
    expect(getByRole('link', { name: checklist.actions.completeProfile })).toHaveAttribute(
      'href',
      '/settings',
    );
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25');
    expect(queryByText(checklist.done)).not.toBeInTheDocument();
  });

  it('shows the done button once the required steps are done', async () => {
    mocks.isComplete = true;
    const { findByText, getByRole, getByText } = renderChecklist();

    expect(
      await findByText(`${checklist.nextStep}: ${checklist.actions.shareCommunity}`),
    ).toBeInTheDocument();
    expect(getByText(checklist.actions.completeProfile)).toHaveClass('line-through');
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    expect(getByText(checklist.done)).toBeInTheDocument();
  });

  it('links to the grow page until the member has shared', async () => {
    mocks.isComplete = true;
    const { findByRole } = renderChecklist();

    expect(await findByRole('link', { name: checklist.actions.shareCommunity })).toHaveAttribute(
      'href',
      '/grow',
    );
  });

  it('ticks off sharing once the member has shared', async () => {
    mocks.isComplete = true;
    mocks.service.get.mockResolvedValue(['share_community']);
    const { findByText, getByText } = renderChecklist();

    expect(
      await findByText(`${checklist.nextStep}: ${checklist.actions.downloadApp}`),
    ).toBeInTheDocument();
    expect(getByText(checklist.actions.shareCommunity)).toHaveClass('line-through');
  });

  it('saves the dismissal and hides itself', async () => {
    mocks.isComplete = true;
    const { container, findByText } = renderChecklist();

    fireEvent.click(await findByText(checklist.done));

    expect(container).toBeEmptyDOMElement();
    expect(mocks.service.complete).toHaveBeenCalledWith('dismissed');
  });

  it('saves the app download and hides itself once every step is done', async () => {
    mocks.isComplete = true;
    mocks.service.get.mockResolvedValue(['share_community']);
    const { container, findByRole, getByRole } = renderChecklist();

    fireEvent.click(await findByRole('button', { name: new RegExp(checklist.actions.downloadApp) }));
    fireEvent.click(getByRole('button', { name: 'I downloaded it' }));

    expect(mocks.service.complete).toHaveBeenCalledWith('download_app');
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  it('shows the short site name under the app icon', async () => {
    const settings = {
      siteName: 'Precious Plastic Community',
      siteNameShort: 'Precious Plastic',
      pwaIcons: { 256: '/icon-256.png' },
    } as unknown as TenantSettingsContext;
    const router = createMemoryRouter([{ path: '/', element: <NewMemberChecklist /> }]);
    const { findByRole, findByText } = render(
      <TenantContext.Provider value={settings}>
        <RouterProvider router={router} />
      </TenantContext.Provider>,
    );

    fireEvent.click(await findByRole('button', { name: new RegExp(checklist.actions.downloadApp) }));

    expect(await findByText('Precious Plastic')).toBeInTheDocument();
  });

  it('ticks off the app step when the browser installs the app', async () => {
    const { findByText, getByText } = renderChecklist();
    await findByText(checklist.title);

    act(() => markAppDownloaded());

    expect(mocks.service.complete).toHaveBeenCalledWith('download_app');
    expect(getByText(checklist.actions.downloadApp)).toHaveClass('line-through');
  });

  it('saves the app download when opened as an installed app', async () => {
    mocks.isRunningAsApp = true;
    await renderLoadedChecklist();

    await waitFor(() => expect(mocks.service.complete).toHaveBeenCalledWith('download_app'));
  });
});
