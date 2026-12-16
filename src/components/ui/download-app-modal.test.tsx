import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DownloadAppModal, type DownloadAppModalProps } from './download-app-modal';

const renderModal = (props: Partial<DownloadAppModalProps> = {}) =>
  render(
    <DownloadAppModal
      open
      onOpenChange={vi.fn()}
      onDone={vi.fn()}
      {...props}
    />,
  );

describe('DownloadAppModal', () => {
  it('shows the iOS steps by default', () => {
    renderModal();

    expect(screen.getByText('Open the share menu')).toBeInTheDocument();
    expect(screen.queryByText('Tap “Download the app”')).not.toBeInTheDocument();
  });

  it('shows the Android steps in the Android tab', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(screen.getByRole('tab', { name: 'Android' }));

    expect(screen.getByText('Tap “Download the app”')).toBeInTheDocument();
    expect(screen.queryByText('Open the share menu')).not.toBeInTheDocument();
  });

  it('only shows the download button when the browser can install the app', () => {
    const { unmount } = renderModal({ defaultPlatform: 'android' });

    expect(screen.queryByRole('button', { name: 'Download the app' })).not.toBeInTheDocument();

    unmount();
    const onInstall = vi.fn();
    renderModal({ defaultPlatform: 'android', onInstall });

    screen.getByRole('button', { name: 'Download the app' }).click();

    expect(onInstall).toHaveBeenCalled();
  });

  it('calls onDone when the person has downloaded the app', async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    renderModal({ onDone });

    await user.click(screen.getByRole('button', { name: 'I downloaded it' }));

    expect(onDone).toHaveBeenCalled();
  });

});
