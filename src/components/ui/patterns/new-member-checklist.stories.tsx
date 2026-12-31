import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useStorybookTenant } from '../../../../.storybook/tenants';
import { Button } from '../button';
import { Card, CardContent, CardHeader, cardVariants } from '../card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible';
import { DownloadAppModal } from '../download-app-modal';
import ArrowFullRight from '../icons/arrow-full-right.svg?react';
import Check from '../icons/check.svg?react';
import ChevronDown from '../icons/chevron-down.svg?react';
import ChevronUp from '../icons/chevron-up.svg?react';

type NewMemberChecklistProps = {
  isProfileComplete: boolean;
  hasShared: boolean;
  isAppDownloaded: boolean;
};

const rowClassName = 'flex items-center gap-3 py-2';
const markerClassName =
  'flex size-6 shrink-0 items-center justify-center rounded-full bg-softblue text-xs';

const getSteps = ({ isProfileComplete, hasShared, isAppDownloaded }: NewMemberChecklistProps) => [
  { label: 'Create your account', isComplete: true },
  { label: 'Complete your profile', href: '#settings', isComplete: isProfileComplete },
  { label: 'Share the community', href: '#share', isComplete: hasShared },
  { label: 'Download the app', isComplete: isAppDownloaded },
];

function StepContent({ label, number }: { label: string; number: number }) {
  return (
    <>
      <span className={markerClassName} aria-hidden="true">
        {number}
      </span>
      <span className="flex-1">{label}</span>
      <ArrowFullRight className="size-4 text-muted-foreground" aria-hidden="true" />
    </>
  );
}

function NewMemberChecklist(props: NewMemberChecklistProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isDownloadAppOpen, setIsDownloadAppOpen] = useState(false);
  const [isAppDownloaded, setIsAppDownloaded] = useState(props.isAppDownloaded);
  const tenant = useStorybookTenant();
  const steps = getSteps({ ...props, isAppDownloaded });
  const nextStep = steps.find((step) => !step.isComplete);
  const progress = Math.round(
    (steps.filter((step) => step.isComplete).length / steps.length) * 100,
  );

  if (!nextStep) {
    return null;
  }

  return (
    <Card variant="outline" className="max-w-130 overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="flex-row items-start justify-between">
          <div className="flex flex-col">
            <h2 className="text-base leading-tight">Get started on the community</h2>
            {nextStep && (
              <p className="text-xs text-muted-foreground">{`Next step: ${nextStep.label}`}</p>
            )}
          </div>
          <CollapsibleTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={isOpen ? 'Hide steps' : 'Show steps'}
              />
            }
          >
            {isOpen ? <ChevronUp /> : <ChevronDown />}
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>
            <ol className="flex flex-col pt-2 text-sm">
              {steps.map((step, index) =>
                step.isComplete ? (
                  <li key={step.label} className={rowClassName}>
                    <span className={markerClassName} aria-hidden="true">
                      <Check className="size-4 text-green" />
                    </span>
                    <span className="text-muted-foreground line-through">{step.label}</span>
                  </li>
                ) : (
                  <li key={step.label}>
                    {step.href ? (
                      <a href={step.href} className={`${rowClassName} hover:underline`}>
                        <StepContent label={step.label} number={index + 1} />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsDownloadAppOpen(true)}
                        className={`${rowClassName} w-full cursor-pointer text-left hover:underline`}
                      >
                        <StepContent label={step.label} number={index + 1} />
                      </button>
                    )}
                  </li>
                ),
              )}
            </ol>
            {props.isProfileComplete && (
              <Button variant="secondary" className="mt-2 w-full">
                <Check />
                I'm all set up
              </Button>
            )}
          </CardContent>
        </CollapsibleContent>
        <div
          role="progressbar"
          aria-label="Onboarding progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="-mb-4 mt-4 h-1 w-full overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full bg-green" style={{ width: `${progress}%` }} />
        </div>
      </Collapsible>

      <DownloadAppModal
        open={isDownloadAppOpen}
        onOpenChange={setIsDownloadAppOpen}
        siteName={tenant.name}
        iconUrl={tenant.appIcon}
        onDone={() => setIsAppDownloaded(true)}
      />
    </Card>
  );
}

function UserMenuEntry(props: NewMemberChecklistProps) {
  const steps = getSteps(props);
  const nextStep = steps.find((step) => !step.isComplete);
  const completedCount = steps.filter((step) => step.isComplete).length;

  if (!nextStep) {
    return null;
  }

  return (
    <div className="w-56 rounded-lg border bg-white p-2 shadow-md">
      <a
        href={nextStep.href ?? '#news'}
        className={cn(
          cardVariants({ variant: 'flush' }),
          'overflow-hidden no-underline hover:bg-muted/50',
        )}
      >
        <span className="flex items-center justify-between gap-2 p-3">
          <span className="flex flex-col">
            <span className="font-heading text-base leading-tight">Get started on the community</span>
            <span className="text-xs text-muted-foreground">{`Next step: ${nextStep.label}`}</span>
          </span>
          <ArrowFullRight className="size-4 flex-none text-muted-foreground" aria-hidden="true" />
        </span>
        <span aria-hidden="true" className="h-1 w-full bg-muted">
          <span
            className="block h-full bg-green"
            style={{ width: `${(completedCount / steps.length) * 100}%` }}
          />
        </span>
      </a>
    </div>
  );
}

const meta = {
  title: 'Patterns/NewMemberChecklist',
  component: NewMemberChecklist,
  args: { isProfileComplete: false, hasShared: false, isAppDownloaded: false },
  parameters: {
    docs: {
      description: {
        component:
          'Shows a new member what to do next, with their progress. It sits beside the news list, and above it on small screens. Its steps can be hidden. Some steps are optional: once the required ones are done the member can dismiss it, and once every step is done it goes away by itself. The entry at the top of the user menu looks like the checklist closed up: the same title, next step and progress bar. It links to the next step, or to the checklist for the download step, until it is dismissed or done. The share step links to the share page and ticks off once the member shares, or someone opens their link. The download step opens DownloadAppModal, and ticks off when the browser installs the app, when the member opens the app, or when they say they downloaded it. Mirrors `NewMemberChecklist` and `NewMemberChecklistMenuItem` in `src/pages/News`. Built from Card, Collapsible and Button. The rest of the user menu is left out: it still comes from `theme-ui` and `oa-components`.',
      },
    },
  },
} satisfies Meta<typeof NewMemberChecklist>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ProfileComplete: Story = {
  args: { isProfileComplete: true },
};

export const Shared: Story = {
  args: { isProfileComplete: true, hasShared: true },
};

export const InUserMenu: Story = {
  render: (args) => <UserMenuEntry {...args} />,
};

export const InUserMenuProfileComplete: Story = {
  args: { isProfileComplete: true },
  render: (args) => <UserMenuEntry {...args} />,
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
