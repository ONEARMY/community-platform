import { Icon } from 'oa-components';
import { useEffect, useState } from 'react';
import { type SubscriptionStatus, stripeService } from 'src/services/stripeService';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { buttons, membership } from './labels';
import { formatStripeDate, getMembershipState } from './membership';

type Subscription = NonNullable<SubscriptionStatus['subscription']>;

interface IProps {
  subscription: Subscription;
  tier?: { displayName: string; imageUrl?: string | null };
  onChange: () => Promise<void>;
}

interface IFailure {
  message: string;
  paymentUrl?: string | null;
}

type Action = 'pause' | 'resume' | 'keep';

export const MembershipCard = ({ subscription, tier, onChange }: IProps) => {
  const [dialog, setDialog] = useState<'pause' | 'resume' | null>(null);
  const [pending, setPending] = useState<Action | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<IFailure | null>(null);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsRedirecting(false);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const state = getMembershipState(subscription);
  const isBusy = pending !== null || isRedirecting;
  const canPause = state === 'active' && subscription.status === 'active';

  const run = async (action: Action) => {
    setDialog(null);
    setPending(action);
    setMessage(null);
    setFailure(null);

    const result =
      action === 'pause'
        ? await stripeService.pauseMembership()
        : await stripeService.resumeMembership();

    if (result.ok) {
      await onChange();
      if (action === 'pause') {
        setMessage(membership.pausePlanned.success);
      } else if (action === 'keep') {
        setMessage(membership.pausePlanned.kept);
      }
    } else {
      setFailure({ message: result.error, paymentUrl: result.paymentUrl });
    }

    setPending(null);
  };

  const handleManage = async () => {
    setIsRedirecting(true);
    const url = await stripeService.createPortalSession();
    if (url) {
      window.location.href = url;
    } else {
      setIsRedirecting(false);
    }
  };

  const manageButton = (variant: 'default' | 'outline') => (
    <Button
      data-cy="manage-subscription"
      type="button"
      variant={variant}
      disabled={isBusy}
      onClick={handleManage}
    >
      {isRedirecting ? buttons.redirecting : buttons.manageSubscription}
    </Button>
  );

  const resumeButton = (
    <Button
      data-cy="resume-membership"
      type="button"
      disabled={isBusy}
      onClick={() => setDialog('resume')}
    >
      {pending === 'resume' ? buttons.resuming : buttons.resumeMembership}
    </Button>
  );

  const getDetails = () => {
    switch (state) {
      case 'pausePlanned': {
        const date = formatStripeDate(subscription.pauseScheduledAt ?? 0);
        return {
          status: membership.pausePlanned.status(date),
          line: membership.pausePlanned.line(tier?.displayName, date),
          texts: [membership.pausePlanned.text, membership.pausePlanned.cancelInstead],
        };
      }
      case 'paused':
        return {
          status: membership.paused.status,
          line: membership.paused.line(formatStripeDate(subscription.pausedAt ?? 0)),
          texts: [membership.paused.text],
        };
      case 'setToEnd': {
        const date = formatStripeDate(subscription.cancelAt ?? 0);
        return {
          status: membership.setToEnd.status(date),
          line: membership.setToEnd.line(tier?.displayName, date),
          texts: [membership.setToEnd.text],
        };
      }
      default:
        return {
          status: membership.active.status,
          line: tier?.displayName,
          texts: [membership.active.text],
        };
    }
  };
  const details = getDetails();

  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl bg-offwhite p-4 sm:p-6">
      <div className="flex w-full flex-row gap-4">
        <span className={state === 'paused' ? 'shrink-0 opacity-40 grayscale' : 'shrink-0'}>
          {tier?.imageUrl && state !== 'paused' ? (
            <img src={tier.imageUrl} alt={tier.displayName} className="size-9 object-contain" />
          ) : (
            <Icon glyph="supporter" size={45} sx={{ color: '#d61f30' }} />
          )}
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <h2 className="font-heading text-lg">{membership.heading}</h2>
          <p className="font-bold">{details.status}</p>
          {details.line && <p className="text-muted-foreground">{details.line}</p>}
          {details.texts.map((text) => (
            <p key={text} className="text-muted-foreground">
              {text}
            </p>
          ))}
        </div>
      </div>

      {message && (
        <Alert variant="success">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {failure && (
        <Alert variant="destructive" className="text-left">
          <AlertDescription>
            <p>{failure.message}</p>
            {failure.paymentUrl && <p>{membership.paymentPending}</p>}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap gap-2">
        {failure?.paymentUrl && (
          <a
            href={failure.paymentUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants()}
          >
            {buttons.completePayment}
          </a>
        )}
        {state === 'active' && (
          <>
            {manageButton('default')}
            {canPause && (
              <Button
                data-cy="pause-membership"
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => setDialog('pause')}
              >
                {pending === 'pause' ? buttons.pausing : buttons.pauseMembership}
              </Button>
            )}
          </>
        )}
        {state === 'pausePlanned' && (
          <>
            <Button
              data-cy="keep-membership"
              type="button"
              disabled={isBusy}
              onClick={() => run('keep')}
            >
              {pending === 'keep' ? buttons.resuming : buttons.keepMembership}
            </Button>
            {manageButton('outline')}
          </>
        )}
        {state === 'paused' && (
          <>
            {!failure?.paymentUrl && resumeButton}
            {manageButton('outline')}
          </>
        )}
        {state === 'setToEnd' && manageButton('default')}
      </div>

      <ConfirmModal
        isOpen={dialog === 'pause'}
        message={membership.confirmPause.title}
        cancelButtonText={membership.confirmPause.cancel}
        confirmButtonText={membership.confirmPause.confirm}
        handleCancel={() => setDialog(null)}
        handleConfirm={() => run('pause')}
        width={420}
      >
        <p>{membership.confirmPause.intro}</p>
        <ul className="list-disc space-y-2 pl-5">
          {membership.confirmPause.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </ConfirmModal>

      <ConfirmModal
        isOpen={dialog === 'resume'}
        message={membership.confirmResume.title}
        cancelButtonText={membership.confirmResume.cancel}
        confirmButtonText={membership.confirmResume.confirm}
        handleCancel={() => setDialog(null)}
        handleConfirm={() => run('resume')}
        width={420}
      >
        <ul className="list-disc space-y-2 pl-5">
          {membership.confirmResume.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </ConfirmModal>
    </div>
  );
};
