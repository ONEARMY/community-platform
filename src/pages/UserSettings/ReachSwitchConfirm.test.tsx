import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReachSwitchConfirm } from './ReachSwitchConfirm';

const mockGetPreferences = vi.fn();
const mockSetReach = vi.fn();
const mockToastError = vi.fn();

vi.mock('src/services/notificationsPreferencesViaEmailService', () => ({
  notificationsPreferencesViaEmailService: {
    getPreferences: (...args: unknown[]) => mockGetPreferences(...args),
    setReach: (...args: unknown[]) => mockSetReach(...args),
  },
}));

vi.mock('src/common/Toast', () => ({
  useToast: () => ({ error: mockToastError }),
}));

const source = 'source_type=news&source_id=42';

const renderPage = (reach: 'all' | 'important' | 'none', onInvalidCode = vi.fn()) => {
  render(
    <MemoryRouter>
      <ReachSwitchConfirm
        userCode="abc123"
        reach={reach}
        source={source}
        onInvalidCode={onInvalidCode}
      />
    </MemoryRouter>,
  );
  return { onInvalidCode };
};

describe('ReachSwitchConfirm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPreferences.mockResolvedValue({ contentReach: 'important' });
    mockSetReach.mockResolvedValue({ ok: true });
  });

  it('asks first and changes nothing on opening', async () => {
    renderPage('all');

    expect(await screen.findByText('Switch to All updates?')).toBeInTheDocument();
    expect(
      screen.getByText('Big updates plus the small ones: progress, tests and work in between.'),
    ).toBeInTheDocument();
    expect(mockSetReach).not.toHaveBeenCalled();
  });

  it('switches after one click, then shows what it means', async () => {
    renderPage('all');

    await userEvent.click(await screen.findByRole('button', { name: 'Switch to All updates' }));

    expect(mockSetReach).toHaveBeenCalledWith('abc123', 'all', source);
    expect(await screen.findByText("You'll now get every update")).toBeInTheDocument();
    expect(screen.getByText('Including the small updates in between.')).toBeInTheDocument();
  });

  it('undoes the switch', async () => {
    renderPage('all');

    await userEvent.click(await screen.findByRole('button', { name: 'Switch to All updates' }));
    await userEvent.click(
      await screen.findByRole('button', { name: 'Undo: back to big updates only' }),
    );

    expect(mockSetReach).toHaveBeenLastCalledWith('abc123', 'important', source);
    expect(await screen.findByText('Back to Big updates')).toBeInTheDocument();
  });

  it('steps an All updates reader down to Big updates', async () => {
    mockGetPreferences.mockResolvedValue({ contentReach: 'all' });
    renderPage('important');

    await userEvent.click(await screen.findByRole('button', { name: 'Switch to Big updates' }));

    expect(mockSetReach).toHaveBeenCalledWith('abc123', 'important', source);
    expect(await screen.findByText("You'll only get the big updates now")).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Undo: keep getting every update' }),
    ).toBeInTheDocument();
  });

  it('switches to no news updates, and undoes back to the old setting', async () => {
    mockGetPreferences.mockResolvedValue({ contentReach: 'all' });
    renderPage('none');

    expect(await screen.findByText('Switch to no news updates?')).toBeInTheDocument();
    expect(
      screen.getByText("You'll still get emails about comments, replies and research you follow."),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Switch to no news updates' }));

    expect(mockSetReach).toHaveBeenCalledWith('abc123', 'none', source);
    expect(await screen.findByText("You won't get news updates now")).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Undo: keep getting every update' }));

    expect(mockSetReach).toHaveBeenLastCalledWith('abc123', 'all', source);
    expect(await screen.findByText('Back to All updates')).toBeInTheDocument();
  });

  it('says so when the reader already has that setting', async () => {
    mockGetPreferences.mockResolvedValue({ contentReach: null });
    renderPage('important');

    expect(await screen.findByText("You're already on Big updates")).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows an error and stays on the question when saving fails', async () => {
    mockSetReach.mockRejectedValue(new Error("We couldn't save your choice. Try again."));
    renderPage('all');

    await userEvent.click(await screen.findByRole('button', { name: 'Switch to All updates' }));

    await waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith("We couldn't save your choice. Try again."),
    );
    expect(screen.getByText('Switch to All updates?')).toBeInTheDocument();
  });

  it('reports a link that does not work', async () => {
    mockGetPreferences.mockResolvedValue(null);
    const { onInvalidCode } = renderPage('all');

    await waitFor(() => expect(onInvalidCode).toHaveBeenCalled());
  });

  it('links to all email settings', async () => {
    renderPage('all');

    expect(await screen.findByRole('link', { name: 'See all your email settings' })).toHaveAttribute(
      'href',
      '/email-preferences?code=abc123',
    );
  });
});
