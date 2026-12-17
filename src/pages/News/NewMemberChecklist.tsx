import { observer } from 'mobx-react';
import { useContext, useState } from 'react';
import { Link } from 'react-router';
import { TenantContext } from 'src/pages/common/TenantContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DownloadAppModal } from '@/components/ui/download-app-modal';
import ArrowFullRight from '@/components/ui/icons/arrow-full-right.svg?react';
import Check from '@/components/ui/icons/check.svg?react';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronUp from '@/components/ui/icons/chevron-up.svg?react';
import { cn } from '@/lib/utils';
import { fireConfetti } from '@/utils/fireConfetti';
import { checklist } from './labels';
import { type ChecklistStep, getAppPlatform, useNewMemberChecklist } from './useNewMemberChecklist';

const rowClassName = 'flex items-center gap-3 py-2';
const markerClassName =
  'flex size-6 shrink-0 items-center justify-center rounded-full bg-softblue text-xs';

const ChecklistItem = ({
  step,
  number,
  onSelect,
}: {
  step: ChecklistStep;
  number: number;
  onSelect?: () => void;
}) => {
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
      <ArrowFullRight className="size-4 text-muted-foreground" aria-hidden="true" />
    </>
  );

  return (
    <li data-cy="checklist-item-todo">
      {step.href ? (
        <Link to={step.href} className={cn(rowClassName, 'hover:underline')}>
          {content}
        </Link>
      ) : onSelect ? (
        <button
          type="button"
          onClick={onSelect}
          className={cn(rowClassName, 'w-full cursor-pointer text-left hover:underline')}
        >
          {content}
        </button>
      ) : (
        <div className={rowClassName}>{content}</div>
      )}
    </li>
  );
};

export const NewMemberChecklist = observer(({ className }: { className?: string }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isDownloadAppOpen, setIsDownloadAppOpen] = useState(false);
  const tenant = useContext(TenantContext);
  const {
    isAvailable,
    isDismissed,
    steps,
    nextStep,
    isSetUp,
    progress,
    dismiss,
    canInstallApp,
    installApp,
    markAppDownloaded,
  } = useNewMemberChecklist();

  if (!isAvailable || isDismissed) {
    return null;
  }

  const installAndCelebrate = async () => {
    if (await installApp()) {
      fireConfetti();
      markAppDownloaded();
      setIsDownloadAppOpen(false);
    }
  };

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
                <ChecklistItem
                  key={step.id}
                  step={step}
                  number={index + 1}
                  onSelect={
                    step.id === 'downloadApp' ? () => setIsDownloadAppOpen(true) : undefined
                  }
                />
              ))}
            </ol>

            {isSetUp && (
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

      <DownloadAppModal
        open={isDownloadAppOpen}
        onOpenChange={setIsDownloadAppOpen}
        siteName={tenant?.siteName ?? ''}
        iconUrl={tenant?.pwaIcons?.[256] || undefined}
        defaultPlatform={getAppPlatform(navigator.userAgent)}
        onInstall={canInstallApp ? installAndCelebrate : undefined}
        onDone={markAppDownloaded}
      />
    </Card>
  );
});
