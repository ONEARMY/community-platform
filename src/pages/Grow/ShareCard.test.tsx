import '@testing-library/jest-dom/vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ShareCard } from './ShareCard';
import { buttons, card, toasts } from './labels';
import { CONFIRMATION_MS } from './useShareCard';

const mocks = vi.hoisted(() => ({
  toastError: vi.fn(),
  recordShare: vi.fn(),
  fireConfetti: vi.fn(),
}));

vi.mock('@/utils/fireConfetti', () => ({ fireConfetti: mocks.fireConfetti }));

vi.mock('src/common/Toast/useToast', () => ({
  useToast: () => ({ error: mocks.toastError }),
}));

vi.mock('src/services/shareService', () => ({
  shareService: { recordShare: mocks.recordShare },
}));

const LINK = 'https://community.example.com/?ref=DAVE-X4K2';
const MESSAGE = 'Come and see what we make';

const setNavigator = (key: 'share' | 'clipboard', value: unknown) =>
  Object.defineProperty(navigator, key, { value, configurable: true });

const writeText = vi.fn();

const onShared = vi.fn();

const setup = () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  setNavigator('clipboard', { writeText });
  render(<ShareCard link={LINK} message={MESSAGE} onShared={onShared} />);
  return user;
};

describe('ShareCard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.clearAllMocks();
    writeText.mockResolvedValue(undefined);
    mocks.recordShare.mockResolvedValue(true);
    setNavigator('share', undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the member's own link without the protocol", () => {
    setup();

    expect(screen.getByText('community.example.com/?ref=DAVE-X4K2')).toBeInTheDocument();
  });

  it('opens the share sheet with the edited message and the link', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    setNavigator('share', share);
    const user = setup();

    const field = screen.getByLabelText(card.messageLabel);
    await user.clear(field);
    await user.type(field, 'Come and see');
    await user.click(screen.getByRole('button', { name: buttons.shareMessage }));

    expect(share).toHaveBeenCalledWith({ text: 'Come and see', url: LINK });
    expect(writeText).not.toHaveBeenCalled();
    expect(mocks.recordShare).toHaveBeenCalledWith('share_sheet');
    expect(mocks.fireConfetti).toHaveBeenCalled();
  });

  it('does nothing when the share sheet is closed', async () => {
    setNavigator('share', vi.fn().mockRejectedValue(new DOMException('', 'AbortError')));
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.shareMessage }));

    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByText(buttons.messageCopied)).not.toBeInTheDocument();
    expect(mocks.recordShare).not.toHaveBeenCalled();
    expect(mocks.fireConfetti).not.toHaveBeenCalled();
  });

  it('copies the message and link when there is no share sheet, then confirms', async () => {
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.shareMessage }));

    expect(writeText).toHaveBeenCalledWith(`${MESSAGE}\n\n${LINK}`);
    expect(screen.getByRole('button', { name: buttons.messageCopied })).toBeInTheDocument();
    expect(mocks.recordShare).toHaveBeenCalledWith('copy_message');
    expect(mocks.fireConfetti).toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(CONFIRMATION_MS));

    expect(screen.getByRole('button', { name: buttons.shareMessage })).toBeInTheDocument();
  });

  it('copies the message and link when the share sheet fails', async () => {
    setNavigator('share', vi.fn().mockRejectedValue(new Error('Not allowed')));
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.shareMessage }));

    expect(writeText).toHaveBeenCalledWith(`${MESSAGE}\n\n${LINK}`);
    expect(screen.getByRole('button', { name: buttons.messageCopied })).toBeInTheDocument();
  });

  it('copies the link, then confirms', async () => {
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(screen.getByRole('button', { name: buttons.linkCopied })).toBeInTheDocument();
    expect(mocks.recordShare).toHaveBeenCalledWith('copy_link');
    expect(mocks.fireConfetti).toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(CONFIRMATION_MS));

    expect(screen.getByRole('button', { name: buttons.copyLink })).toBeInTheDocument();
  });

  it('says so when copying fails', async () => {
    writeText.mockRejectedValue(new Error('Denied'));
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(mocks.toastError).toHaveBeenCalledWith(toasts.copyFailed);
    expect(screen.queryByText(buttons.linkCopied)).not.toBeInTheDocument();
    expect(mocks.recordShare).not.toHaveBeenCalled();
    expect(mocks.fireConfetti).not.toHaveBeenCalled();
  });

  it('counts a share once it is recorded', async () => {
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(onShared).toHaveBeenCalledTimes(1);
  });

  it('leaves the count alone when the share is not recorded', async () => {
    mocks.recordShare.mockResolvedValue(false);
    const user = setup();

    await user.click(screen.getByRole('button', { name: buttons.copyLink }));

    expect(onShared).not.toHaveBeenCalled();
  });
});
