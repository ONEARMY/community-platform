import { useSyncExternalStore } from 'react';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { checklist } from './labels';

export type ChecklistStep = {
  label: string;
  href?: string;
  isComplete: boolean;
};

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const setDismissed = (storageKey: string, isDismissed: boolean) => {
  if (isDismissed) {
    localStorage.setItem(storageKey, 'true');
  } else {
    localStorage.removeItem(storageKey);
  }
  listeners.forEach((listener) => listener());
};

export const useNewMemberChecklist = () => {
  const { profile, isComplete } = useProfileStore();
  const storageKey = `newMemberChecklistDismissed_${profile?.id}`;

  const isDismissed = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(storageKey) === 'true',
    () => true,
  );

  const steps: ChecklistStep[] = [
    { label: checklist.actions.createAccount, isComplete: true },
    { label: checklist.actions.completeProfile, href: '/settings', isComplete: !!isComplete },
  ];

  const completedCount = steps.filter((step) => step.isComplete).length;

  return {
    isAvailable: !!profile && !profile.type?.isSpace,
    isDismissed,
    steps,
    completedCount,
    progress: Math.round((completedCount / steps.length) * 100),
    nextStep: steps.find((step) => !step.isComplete),
    dismiss: () => setDismissed(storageKey, true),
    reopen: () => setDismissed(storageKey, false),
  };
};
