import '@testing-library/jest-dom/vitest';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Author } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from './Analytics';
import { DownloadWrapper } from './DownloadWrapper';

const mockNavigate = vi.fn();
const mockStore = vi.fn();

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => mockNavigate,
}));
vi.mock('src/stores/Profile/profile.store', () => ({ useProfileStore: () => mockStore() }));
vi.mock('./Analytics', () => ({ trackEvent: vi.fn() }));

const FILE_URL = '/api/documents/project/1/abc';
const file = { id: 'abc', name: 'plans.zip', size: 1024, url: FILE_URL };
const creator = { id: 7, profileType: { isSpace: true }, donationsEnabled: true } as Author;
const nonMember = {
  profile: { id: 1 },
  isMember: false,
  upgradeBadgeForCurrentUser: { actionUrl: '/support' },
};

const setup = (
  store: object,
  props: Partial<React.ComponentProps<typeof DownloadWrapper>> = { files: [file] },
) => {
  mockStore.mockReturnValue(store);
  return render(
    <MemoryRouter>
      <DownloadWrapper contentType="projects" fileDownloadCount={42} {...props} />
    </MemoryRouter>,
  );
};

const fileLink = () => screen.getByRole('link', { name: 'plans.zip (1.00 KB)' });

const setPending = (url: string, expiresAt = Date.now() + 1000) =>
  sessionStorage.setItem('pendingDownload', JSON.stringify({ url, expiresAt }));

describe('DownloadWrapper', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ description: 'All content is free.', campaignId: 'camp' }),
    });
  });

  it('renders nothing without files', () => {
    const { container } = setup(nonMember, {});

    expect(container).toBeEmptyDOMElement();
  });

  it('sends logged-out people to log in', () => {
    setup({});
    fireEvent.click(screen.getByRole('button', { name: 'Download files' }));

    expect(screen.getByText('42 downloads')).toBeInTheDocument();
    expect(mockNavigate).toHaveBeenCalledWith('/sign-in?returnUrl=%2F');
    expect(sessionStorage.getItem('pendingDownload')).toContain(FILE_URL);
  });

  it('links straight to the file and invites non-members to join', async () => {
    setup(nonMember);

    expect(fileLink()).toHaveAttribute('href', FILE_URL);
    expect(fileLink()).toHaveAttribute('download');
    expect(fireEvent.click(fileLink())).toBe(true);

    expect(await screen.findByText('All content is free.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Become a member' })).toHaveAttribute(
      'href',
      '/support',
    );
    expect(global.fetch).toHaveBeenCalledWith('/api/donation-settings/default');
    expect(trackEvent).toHaveBeenCalledWith({
      action: 'donationModalOpened',
      category: 'projects',
    });
  });

  it('opens an external file link in a new tab', () => {
    setup(nonMember, { fileLink: '/api/documents/project/1/link' });

    const link = screen.getByRole('link', { name: 'Download files (opens in a new tab)' });
    expect(link).toHaveAttribute('href', '/api/documents/project/1/link');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('switches to the donation form when the creator accepts donations', async () => {
    setup(nonMember, { files: [file], author: creator });
    fireEvent.click(fileLink());
    fireEvent.click(await screen.findByRole('button', { name: 'Donate to creator' }));

    expect(screen.queryByText('Become a member')).not.toBeInTheDocument();
    expect(screen.getByTitle('Donation form')).toHaveAttribute(
      'src',
      'https://donorbox.org/embed/camp?hide_donation_meter=true',
    );
    expect(global.fetch).toHaveBeenCalledWith('/api/donation-settings/7');
  });

  it('closes with "No thanks"', async () => {
    setup(nonMember);
    fireEvent.click(fileLink());
    fireEvent.click(await screen.findByRole('button', { name: 'No thanks' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it.each([
    ['members', { ...nonMember, isMember: true }, { files: [file], author: creator }],
    [
      'people with no badge on offer',
      { ...nonMember, upgradeBadgeForCurrentUser: undefined },
      { files: [file] },
    ],
  ])('shows no dialog to %s', (_, store, props) => {
    setup(store, props);
    fireEvent.click(fileLink());

    expect(global.fetch).not.toHaveBeenCalled();
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it('resumes the download after logging in', async () => {
    setPending(FILE_URL);
    setup(nonMember);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(sessionStorage.getItem('pendingDownload')).toBeNull();
  });

  it('drops a pending download that has expired', () => {
    setPending(FILE_URL, Date.now() - 1);
    setup(nonMember);

    expect(global.fetch).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('pendingDownload')).toBeNull();
  });

  it('opens on the next download after settings fail to load', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({ ok: false, status: 500 } as Response);
    setup(nonMember);
    fireEvent.click(fileLink());
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trackEvent).not.toHaveBeenCalled();

    fireEvent.click(fileLink());
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledTimes(1);
  });

  it('leaves a pending download for another file alone', () => {
    setPending('/api/documents/project/2/other');
    setup(nonMember);

    expect(global.fetch).not.toHaveBeenCalled();
    expect(sessionStorage.getItem('pendingDownload')).toContain('/api/documents/project/2/other');
  });
});
