import { Check } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { referralLabels } from './labels';
import { type ReferralStatus, useSupporterContext } from './SupporterContext';

const ERROR_MESSAGES: Partial<Record<ReferralStatus, string>> = {
  'not-found': referralLabels.notFound,
  rejected: referralLabels.rejected,
  unavailable: referralLabels.unavailable,
};

export const ReferralCodeField = () => {
  const {
    referralStatus,
    referralInput,
    setReferralInput,
    appliedReferral,
    isLoading,
    onOpenReferral,
    onApplyReferral,
    onRemoveReferral,
  } = useSupporterContext();

  const inputRef = useRef<HTMLInputElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const previousStatus = useRef(referralStatus);
  const errorId = useId();
  const isChecking = referralStatus === 'checking';
  const isLocked = isChecking || isLoading;

  useEffect(() => {
    const previous = previousStatus.current;
    previousStatus.current = referralStatus;
    if (previous === 'checking' && referralStatus === 'applied') {
      actionRef.current?.focus();
    } else if (previous === 'applied' && referralStatus === 'closed') {
      actionRef.current?.focus();
    } else if (
      previous === 'closed' ||
      previous === 'checking' ||
      referralStatus === 'rejected' ||
      referralStatus === 'unavailable'
    ) {
      inputRef.current?.focus();
    }
  }, [referralStatus]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (referralInput.trim() && !isLocked) {
        onApplyReferral();
      }
    }
  };

  if (referralStatus === 'closed') {
    return (
      <div className="w-full rounded-unit border border-dashed border-input">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="w-full justify-start"
          ref={actionRef}
          data-cy="referral-toggle"
          onClick={onOpenReferral}
          disabled={isLoading}
        >
          {referralLabels.toggle}
        </Button>
      </div>
    );
  }

  if (referralStatus === 'applied' && appliedReferral) {
    return (
      <div
        data-cy="referral-applied"
        className="flex w-full flex-col gap-1 rounded-unit border border-input bg-muted px-3 py-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold text-foreground">{referralLabels.applied}</span>
            <Check className="size-4 shrink-0" aria-hidden="true" />
            <span className="text-sm text-muted-foreground">{appliedReferral.code}</span>
          </div>
          <Button
            type="button"
            variant="link"
            size="sm"
            ref={actionRef}
            data-cy="referral-remove"
            onClick={onRemoveReferral}
            disabled={isLoading}
          >
            {referralLabels.remove}
          </Button>
        </div>
        {appliedReferral.displayName && (
          <span className="text-sm text-muted-foreground">
            {referralLabels.referredBy(appliedReferral.displayName)}
          </span>
        )}
      </div>
    );
  }

  const errorMessage = ERROR_MESSAGES[referralStatus];
  const isInvalid = referralStatus === 'not-found' || referralStatus === 'rejected';
  const canApply = !!referralInput.trim() && !isLocked;

  return (
    <div
      data-cy="referral-open"
      className={cn(
        'flex w-full flex-col gap-1.5 rounded-unit border border-dashed p-2',
        isInvalid ? 'border-destructive' : 'border-input',
      )}
    >
      <div className="flex w-full items-center gap-1.5">
        <Input
          ref={inputRef}
          variant="filled"
          className="flex-1"
          data-cy="referral-input"
          aria-label={referralLabels.placeholder}
          placeholder={referralLabels.placeholder}
          value={referralInput}
          onChange={(e) => setReferralInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLocked}
          aria-invalid={isInvalid}
          aria-describedby={errorMessage ? errorId : undefined}
        />
        <Button
          type="button"
          variant="outline"
          size="lg"
          data-cy="referral-apply"
          onClick={onApplyReferral}
          disabled={!canApply}
        >
          {isChecking ? referralLabels.checking : referralLabels.apply}
        </Button>
      </div>
      {errorMessage && (
        <p id={errorId} role="status" data-cy="referral-error" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
