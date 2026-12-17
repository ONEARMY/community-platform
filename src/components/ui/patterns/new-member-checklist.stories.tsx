import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button';
import { Card, CardContent, CardHeader } from '../card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../collapsible';
import Check from '../icons/check.svg?react';
import ChevronDown from '../icons/chevron-down.svg?react';
import ChevronRight from '../icons/chevron-right.svg?react';
import ChevronUp from '../icons/chevron-up.svg?react';

type NewMemberChecklistProps = {
  isProfileComplete: boolean;
};

const rowClassName = 'flex items-center gap-3 py-2';
const markerClassName =
  'flex size-6 shrink-0 items-center justify-center rounded-full bg-softblue text-xs';

const getSteps = (isProfileComplete: boolean) => [
  { label: 'Create your account', isComplete: true },
  { label: 'Complete your profile', isComplete: isProfileComplete },
];

function NewMemberChecklist({ isProfileComplete }: NewMemberChecklistProps) {
  const [isOpen, setIsOpen] = useState(true);
  const steps = getSteps(isProfileComplete);
  const nextStep = steps.find((step) => !step.isComplete);
  const progress = Math.round(
    (steps.filter((step) => step.isComplete).length / steps.length) * 100,
  );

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
                    <a href="#settings" className={`${rowClassName} hover:underline`}>
                      <span className={markerClassName} aria-hidden="true">
                        {index + 1}
                      </span>
                      <span className="flex-1">{step.label}</span>
                      <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
                    </a>
                  </li>
                ),
              )}
            </ol>
            {!nextStep && (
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
    </Card>
  );
}

function UserMenuEntry({ isProfileComplete }: NewMemberChecklistProps) {
  const steps = getSteps(isProfileComplete);
  const completedCount = steps.filter((step) => step.isComplete).length;

  return (
    <div className="w-70 rounded-lg border bg-white p-2 shadow-md">
      <a
        href="#news"
        className="flex flex-col gap-2 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm text-foreground no-underline hover:bg-primary/20"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-bold">
            <Check className="size-5" aria-hidden="true" />
            Get started
          </span>
          <span className="text-xs text-muted-foreground">
            {`${completedCount} of ${steps.length} done`}
          </span>
        </span>
        <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-primary/30">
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
  args: { isProfileComplete: false },
  parameters: {
    docs: {
      description: {
        component:
          'Shows a new member what to do next, with their progress. It sits beside the news list, and above it on small screens. Its steps can be hidden, and once every step is done the member can dismiss it. The "Get started" entry at the top of the user menu shows the same progress and brings the checklist back. Mirrors `NewMemberChecklist` and `NewMemberChecklistMenuItem` in `src/pages/News`. Built from Card, Collapsible and Button. The rest of the user menu is left out: it still comes from `theme-ui` and `oa-components`.',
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

export const InUserMenu: Story = {
  render: (args) => <UserMenuEntry {...args} />,
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
