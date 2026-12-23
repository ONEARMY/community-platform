import { describe, expect, it, vi } from 'vitest';
import { getInstallPrompt, listenForInstallPrompt } from './installPrompt';

describe('listenForInstallPrompt', () => {
  it('clears the prompt and reports the install once the app is installed', () => {
    const onInstalled = vi.fn();
    listenForInstallPrompt(onInstalled);

    window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }));
    expect(getInstallPrompt()).not.toBeNull();
    expect(onInstalled).not.toHaveBeenCalled();

    window.dispatchEvent(new Event('appinstalled'));
    expect(getInstallPrompt()).toBeNull();
    expect(onInstalled).toHaveBeenCalledTimes(1);
  });
});
