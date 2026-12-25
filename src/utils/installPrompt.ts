type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

let installPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

const setInstallPrompt = (event: InstallPromptEvent | null) => {
  installPrompt = event;
  listeners.forEach((listener) => listener());
};

export const listenForInstallPrompt = (onInstalled: () => void) => {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    setInstallPrompt(event as InstallPromptEvent);
  });
  window.addEventListener('appinstalled', () => {
    setInstallPrompt(null);
    onInstalled();
  });
};

export const subscribeToInstallPrompt = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getInstallPrompt = () => installPrompt;

export const showInstallPrompt = async () => {
  if (!installPrompt) {
    return false;
  }
  await installPrompt.prompt();
  const { outcome } = await installPrompt.userChoice;
  setInstallPrompt(null);
  return outcome === 'accepted';
};
