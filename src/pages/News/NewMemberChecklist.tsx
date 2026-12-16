import { observer } from 'mobx-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import Check from '@/components/ui/icons/check.svg?react';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';
import ChevronUp from '@/components/ui/icons/chevron-up.svg?react';
import { cn } from '@/lib/utils';
import { checklist } from './labels';
import { type ChecklistStep, useNewMemberChecklist } from './useNewMemberChecklist';

const rowClassName = 'flex items-center gap-3 py-2';
const markerClassName =
  'flex size-6 shrink-0 items-center justify-center rounded-full bg-softblue text-xs';

const ChecklistItem = ({ step, number }: { step: ChecklistStep; number: number }) => {
  if (step.isComplete) {
    return (
      <li className={rowClassName} data-cy="checklist-item-complete">
        <span className={markerClassName} aria-hidden="true">
          <Check className="size-4 text-green" />
        </span>
        <span className="text-muted-foreground line-through">{step.label}</span>
      </li>
    );
  }

  const content = (
    <>
      <span className={markerClassName} aria-hidden="true">
        {number}
      </span>
      <span className="flex-1">{step.label}</span>
      <ChevronRight className="size-5 text-muted-foreground" aria-hidden="true" />
    </>
  );

  return (
    <li data-cy="checklist-item-todo">
      {step.href ? (
        <Link to={step.href} className={cn(rowClassName, 'hover:underline')}>
          {content}
        </Link>
      ) : (
        <div className={rowClassName}>{content}</div>
      )}
    </li>
  );
};

export const NewMemberChecklist = observer(({ className }: { className?: string }) => {
  const [isOpen, setIsOpen] = useState(true);
  const { isAvailable, isDismissed, steps, nextStep, progress, dismiss } = useNewMemberChecklist();

  if (!isAvailable || isDismissed) {
    return null;
  }

  return (
    <Card
      variant="outline"
      className={cn('overflow-hidden', className)}
      data-cy="new-member-checklist"
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="flex-row items-start justify-between">
          <div className="flex flex-col">
            <h2 className="text-base leading-tight">{checklist.title}</h2>
            {nextStep && (
              <p className="text-xs text-muted-foreground" data-cy="checklist-next-step">
                {`${checklist.nextStep}: ${nextStep.label}`}
              </p>
            )}
          </div>
          <CollapsibleTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={isOpen ? checklist.hideSteps : checklist.showSteps}
                title={isOpen ? checklist.hideSteps : checklist.showSteps}
              />
            }
          >
            {isOpen ? <ChevronUp /> : <ChevronDown />}
          </CollapsibleTrigger>
        </CardHeader>

        <CollapsibleContent>
          <CardContent>
            <ol className="flex flex-col pt-2 text-sm">
              {steps.map((step, index) => (
                <ChecklistItem key={step.label} step={step} number={index + 1} />
              ))}
            </ol>

            {!nextStep && (
              <Button
                variant="secondary"
                className="mt-2 w-full"
                onClick={dismiss}
                data-cy="checklist-done"
              >
                <Check />
                {checklist.done}
              </Button>
            )}
          </CardContent>
        </CollapsibleContent>

        <div
          role="progressbar"
          aria-label={checklist.progress}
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
});
