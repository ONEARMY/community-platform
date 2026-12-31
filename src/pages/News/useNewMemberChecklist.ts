import { useEffect, useSyncExternalStore } from 'react';
import {
  type ChecklistRecord,
  newMemberChecklistService,
} from 'src/services/newMemberChecklistService';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import {
  getInstallPrompt,
  showInstallPrompt,
  subscribeToInstallPrompt,
} from 'src/utils/installPrompt';
import type { AppPlatform } from '@/components/ui/download-app-modal';
import { checklist } from './labels';

export type ChecklistStepId =
  | 'createAccount'
  | 'completeProfile'
  | 'shareCommunity'
  | 'downloadApp';

export type ChecklistStep = {
  id: ChecklistStepId;
  label: string;
  href?: string;
  isComplete: boolean;
  isOptional?: boolean;
};

type ChecklistState = {
  profileId?: number;
  isLoaded: boolean;
  records: ChecklistRecord[];
};

const initialState: ChecklistState = { isLoaded: false, records: [] };

let state = initialState;
const listeners = new Set<() => void>();

const setState = (next: ChecklistState) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const isRunningAsApp = () => window.matchMedia('(display-mode: standalone)').matches;

const addRecord = (record: ChecklistRecord) => {
  if (state.records.includes(record)) {
    return;
  }

  setState({ ...state, records: [...state.records, record] });
  newMemberChecklistService.complete(record);
};

const load = async (profileId: number) => {
  if (state.profileId === profileId) {
    return;
  }

  setState({ ...initialState, profileId });
  const records = await newMemberChecklistService.get();

  if (state.profileId !== profileId) {
    return;
  }

  setState({ profileId, isLoaded: true, records });

  if (!records.includes('download_app') && isRunningAsApp()) {
    addRecord('download_app');
  }
};

export const resetNewMemberChecklist = () => setState(initialState);

export const markCommunityShared = () => addRecord('share_community');

export const markAppDownloaded = () => addRecord('download_app');

export const getAppPlatform = (userAgent: string): AppPlatform =>
  /android/i.test(userAgent) ? 'android' : 'ios';

export const useNewMemberChecklist = () => {
  const { profile, isComplete } = useProfileStore();
  const profileId = profile?.id;
  const isMember = !!profile && !profile.type?.isSpace;

  useEffect(() => {
    if (isMember && profileId) {
      load(profileId);
    }
  }, [isMember, profileId]);

  const { isLoaded, records } = useSyncExternalStore(
    subscribe,
    () => state,
    () => initialState,
  );

  const canInstallApp = useSyncExternalStore(
    subscribeToInstallPrompt,
    () => !!getInstallPrompt(),
    () => false,
  );

  const steps: ChecklistStep[] = [
    { id: 'createAccount', label: checklist.actions.createAccount, isComplete: true },
    {
      id: 'completeProfile',
      label: checklist.actions.completeProfile,
      href: '/settings',
      isComplete: !!isComplete,
    },
    {
      id: 'shareCommunity',
      label: checklist.actions.shareCommunity,
      href: '/grow',
      isComplete: records.includes('share_community'),
      isOptional: true,
    },
    {
      id: 'downloadApp',
      label: checklist.actions.downloadApp,
      isComplete: records.includes('download_app'),
      isOptional: true,
    },
  ];

  const completedCount = steps.filter((step) => step.isComplete).length;
  const isAllComplete = completedCount === steps.length;

  return {
    isAvailable: isMember && isLoaded && !isAllComplete && !records.includes('dismissed'),
    isSetUp: steps.every((step) => step.isOptional || step.isComplete),
    steps,
    progress: Math.round((completedCount / steps.length) * 100),
    nextStep: steps.find((step) => !step.isComplete),
    dismiss: () => addRecord('dismissed'),
    canInstallApp,
    installApp: showInstallPrompt,
    markAppDownloaded,
  };
};
