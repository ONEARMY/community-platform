import type { ComponentType, SVGProps } from 'react';
import { AppIcon } from '@/components/ui/app-icon';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import AddToHomeScreen from '@/components/ui/icons/add-to-home-screen.svg?react';
import Android from '@/components/ui/icons/android.svg?react';
import Check from '@/components/ui/icons/check.svg?react';
import Download from '@/components/ui/icons/download.svg?react';
import Ios from '@/components/ui/icons/ios.svg?react';
import Share from '@/components/ui/icons/share.svg?react';
import Smartphone from '@/components/ui/icons/smartphone.svg?react';
import { PhoneFrame } from '@/components/ui/phone-frame';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fireConfetti } from '@/utils/fireConfetti';

export type AppPlatform = 'ios' | 'android';

type InstallStep = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  description: string;
};

const OPEN_ON_PHONE = 'Open this page on your phone';
const DOWNLOAD_BUTTON = 'Download the app';

const iosSteps: InstallStep[] = [
  {
    icon: Smartphone,
    title: OPEN_ON_PHONE,
    description: 'Use Safari, the browser on your iPhone.',
  },
  { icon: Share, title: 'Open the share menu', description: 'Tap the share button in Safari.' },
  {
    icon: AddToHomeScreen,
    title: 'Add it to your home screen',
    description: 'Scroll down and tap “Add to Home Screen”.',
  },
  { icon: Check, title: 'Tap “Add”', description: 'The app is now on your home screen.' },
];

const androidSteps: InstallStep[] = [
  {
    icon: Smartphone,
    title: OPEN_ON_PHONE,
    description: 'Use the browser on your phone, such as Chrome.',
  },
  {
    icon: Download,
    title: `Tap “${DOWNLOAD_BUTTON}”`,
    description: 'Can’t see it? Use “Add to home screen” in the browser menu.',
  },
];

const StepList = ({ steps }: { steps: InstallStep[] }) => (
  <ol className="flex flex-col gap-4">
    {steps.map(({ icon: Icon, title, description }) => (
      <li key={title} className="flex items-center gap-3">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
          aria-hidden="true"
        >
          <Icon className="size-4" />
        </span>
        <span className="flex flex-col">
          <span className="font-heading text-base">{title}</span>
          <span className="text-sm text-muted-foreground">{description}</span>
        </span>
      </li>
    ))}
  </ol>
);

export interface DownloadAppModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  siteName: string;
  iconUrl?: string;
  defaultPlatform?: AppPlatform;
  onInstall?: () => void;
  onDone: () => void;
}

export function DownloadAppModal({
  open,
  onOpenChange,
  siteName,
  iconUrl,
  defaultPlatform = 'ios',
  onInstall,
  onDone,
}: DownloadAppModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        variant="strong"
        className="max-h-11/12 overflow-y-auto sm:max-w-md"
        data-cy="download-app-modal"
      >
        <DialogHeader variant="strong">
          <DialogTitle>How to download the app</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6 p-4">
          {iconUrl && (
            <div className="-mx-4 -mt-4 flex justify-center border-b-2 border-outline bg-muted pt-4">
              <PhoneFrame>
                <div className="grid w-full grid-cols-3 justify-items-center gap-y-3">
                  <AppIcon />
                  <AppIcon src={iconUrl} name={siteName} />
                  <AppIcon />
                  <AppIcon />
                  <AppIcon />
                  <AppIcon />
                </div>
              </PhoneFrame>
            </div>
          )}

          <Tabs defaultValue={defaultPlatform}>
            <TabsList variant="outline">
              <TabsTrigger value="ios">
                <Ios />
                iOS
              </TabsTrigger>
              <TabsTrigger value="android">
                <Android />
                Android
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ios">
              <StepList steps={iosSteps} />
            </TabsContent>

            <TabsContent value="android">
              <div className="flex flex-col gap-6">
                <StepList steps={androidSteps} />
                {onInstall && (
                  <Button size="lg" onClick={onInstall} data-cy="download-app-install">
                    <Download />
                    {DOWNLOAD_BUTTON}
                  </Button>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <DialogClose
            render={<Button variant="soft" size="lg" />}
            onClick={() => {
              fireConfetti();
              onDone();
            }}
            data-cy="download-app-done"
          >
            <Check />I downloaded it
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
