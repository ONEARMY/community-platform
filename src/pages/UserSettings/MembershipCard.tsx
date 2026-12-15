import { Icon } from 'oa-components';
import { useEffect, useState } from 'react';
import { stripeService } from 'src/services/stripeService';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { membershipLabels } from './labels';
import { getMembershipDetails, type Subscription } from './membership';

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

const ManageSubscriptionButton = ({
  variant,
  disabled,
}: {
  variant?: 'outline';
  disabled: boolean;
}) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsRedirecting(false);
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const handleClick = async () => {
    setIsRedirecting(true);
    const url = await stripeService.createPortalSession();
    if (url) {
      window.location.href = url;
    } else {
      setIsRedirecting(false);
    }
  };

  return (
    <Button
      data-cy="manage-subscription"
      type="button"
      variant={variant}
      disabled={disabled || isRedirecting}
      onClick={handleClick}
    >
      {isRedirecting ? membershipLabels.buttons.redirecting : membershipLabels.buttons.manage}
    </Button>
  );
};

export const MembershipCard = ({ subscription, tier, onChange }: IProps) => {
  const [dialog, setDialog] = useState<'pause' | 'resume' | null>(null);
  const [pending, setPending] = useState<Action | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<IFailure | null>(null);

  const details = getMembershipDetails(subscription, tier?.displayName);
  const isBusy = pending !== null;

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
        setMessage(membershipLabels.pausePlanned.success);
      } else if (action === 'keep') {
        setMessage(membershipLabels.pausePlanned.kept);
      }
    } else {
      setFailure({ message: result.error, paymentUrl: result.paymentUrl });
    }

    setPending(null);
  };

  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl bg-offwhite p-4 sm:p-6">
      <div className="flex w-full flex-row gap-4">
        <span className={details.state === 'paused' ? 'shrink-0 opacity-40 grayscale' : 'shrink-0'}>
          {tier?.imageUrl && details.state !== 'paused' ? (
            <img src={tier.imageUrl} alt={tier.displayName} className="size-9 object-contain" />
          ) : (
            <Icon glyph="supporter" size={45} sx={{ color: '#d61f30' }} />
          )}
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <h2 className="font-heading text-lg">{membershipLabels.heading}</h2>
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
            {failure.paymentUrl && <p>{membershipLabels.paymentPending}</p>}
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
            {membershipLabels.buttons.completePayment}
          </a>
        )}
        {details.state === 'active' && (
          <>
            <ManageSubscriptionButton disabled={isBusy} />
            <Button
              data-cy="pause-membership"
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => setDialog('pause')}
            >
              {pending === 'pause'
                ? membershipLabels.buttons.pausing
                : membershipLabels.buttons.pause}
            </Button>
          </>
        )}
        {details.state === 'pausePlanned' && (
          <>
            <Button
              data-cy="keep-membership"
              type="button"
              disabled={isBusy}
              onClick={() => run('keep')}
            >
              {pending === 'keep'
                ? membershipLabels.buttons.resuming
                : membershipLabels.buttons.keep}
            </Button>
            <ManageSubscriptionButton variant="outline" disabled={isBusy} />
          </>
        )}
        {details.state === 'paused' && (
          <>
            {!failure?.paymentUrl && (
              <Button
                data-cy="resume-membership"
                type="button"
                disabled={isBusy}
                onClick={() => setDialog('resume')}
              >
                {pending === 'resume'
                  ? membershipLabels.buttons.resuming
                  : membershipLabels.buttons.resume}
              </Button>
            )}
            <ManageSubscriptionButton variant="outline" disabled={isBusy} />
          </>
        )}
        {details.state === 'setToEnd' && <ManageSubscriptionButton disabled={isBusy} />}
      </div>

      <ConfirmModal
        isOpen={dialog === 'pause'}
        message={membershipLabels.confirmPause.title}
        cancelButtonText={membershipLabels.confirmPause.cancel}
        confirmButtonText={membershipLabels.confirmPause.confirm}
        handleCancel={() => setDialog(null)}
        handleConfirm={() => run('pause')}
        width={420}
      >
        <p>{membershipLabels.confirmPause.intro}</p>
        <ul className="list-disc space-y-2 pl-5">
          {membershipLabels.confirmPause.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </ConfirmModal>

      <ConfirmModal
        isOpen={dialog === 'resume'}
        message={membershipLabels.confirmResume.title}
        cancelButtonText={membershipLabels.confirmResume.cancel}
        confirmButtonText={membershipLabels.confirmResume.confirm}
        handleCancel={() => setDialog(null)}
        handleConfirm={() => run('resume')}
        width={420}
      >
        <ul className="list-disc space-y-2 pl-5">
          {membershipLabels.confirmResume.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </ConfirmModal>
    </div>
  );
};
