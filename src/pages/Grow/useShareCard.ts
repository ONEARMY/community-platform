import { useEffect, useRef, useState } from 'react';
import { useToast } from 'src/common/Toast/useToast';
import { type ShareMethod, shareService } from 'src/services/shareService';
import { fireConfetti } from '@/utils/fireConfetti';
import { toasts } from './labels';

export const CONFIRMATION_MS = 2000;

type Copied = 'message' | 'link' | null;

const COPY_METHODS: Record<Exclude<Copied, null>, ShareMethod> = {
  message: 'copy_message',
  link: 'copy_link',
};

export const useShareCard = (message: string, link: string, onShared?: () => void) => {
  const [copied, setCopied] = useState<Copied>(null);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useToast();

  useEffect(() => () => clearTimeout(timeout.current), []);

  const celebrate = async (method: ShareMethod) => {
    fireConfetti();

    if (onShared && (await shareService.recordShare(method))) {
      onShared();
    }
  };

  const copy = async (text: string, what: Exclude<Copied, null>) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast.error(toasts.copyFailed);
      return;
    }

    celebrate(COPY_METHODS[what]);
    setCopied(what);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setCopied(null), CONFIRMATION_MS);
  };

  const shareMessage = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: message, url: link });
        celebrate('share_sheet');
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }
      }
    }

    await copy(`${message}\n\n${link}`, 'message');
  };

  const copyLink = () => copy(link, 'link');

  return { copied, shareMessage, copyLink };
};
