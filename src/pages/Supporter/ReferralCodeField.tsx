import { Check } from 'lucide-react';
import { type KeyboardEvent, useId, useRef } from 'react';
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

  const containerRef = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const isChecking = referralStatus === 'checking';
  const isLocked = isChecking || isLoading;
  const isInvalid = referralStatus === 'not-found' || referralStatus === 'rejected';
  const canApply = !!referralInput.trim() && !isLocked;
  const errorMessage = ERROR_MESSAGES[referralStatus];

  const handleApply = () => {
    containerRef.current?.focus();
    onApplyReferral();
  };

  const handleRemove = () => {
    containerRef.current?.focus();
    onRemoveReferral();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (canApply) {
        handleApply();
      }
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="group"
      aria-label={referralLabels.placeholder}
      className="w-full rounded-unit outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {referralStatus === 'closed' ? (
        <div className="w-full rounded-unit border border-dashed border-input">
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="w-full justify-start"
            data-cy="referral-toggle"
            onClick={onOpenReferral}
            disabled={isLoading}
          >
            {referralLabels.toggle}
          </Button>
        </div>
      ) : referralStatus === 'applied' && appliedReferral ? (
        <div
          data-cy="referral-applied"
          className="flex w-full flex-col gap-1 rounded-unit border border-input bg-muted px-3 py-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-semibold text-foreground">
                {referralLabels.applied}
              </span>
              <Check className="size-4 shrink-0" aria-hidden="true" />
              <span className="text-sm text-muted-foreground">{appliedReferral.code}</span>
            </div>
            <Button
              type="button"
              variant="link"
              size="sm"
              data-cy="referral-remove"
              onClick={handleRemove}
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
      ) : (
        <div
          data-cy="referral-open"
          className={cn(
            'flex w-full flex-col gap-1.5 rounded-unit border border-dashed p-2',
            isInvalid ? 'border-destructive' : 'border-input',
          )}
        >
          <div className="flex w-full items-center gap-1.5">
            <Input
              autoFocus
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
              onClick={handleApply}
              disabled={!canApply}
            >
              {isChecking ? referralLabels.checking : referralLabels.apply}
            </Button>
          </div>
          <p
            id={errorId}
            role="status"
            data-cy="referral-error"
            className={errorMessage ? 'text-sm text-destructive' : 'sr-only'}
          >
            {errorMessage}
          </p>
        </div>
      )}
    </div>
  );
};
