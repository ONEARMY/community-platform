import { useEffect, useState } from 'react';
import { type ChangeMembershipResponse, stripeService } from 'src/services/stripeService';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import SupporterIcon from '@/components/ui/icons/supporter.svg?react';
import { membershipLabels } from './labels';
import { getMembershipDetails, type Subscription } from './membership';

interface IProps {
  subscription: Subscription;
  tier?: { displayName: string; imageUrl?: string | null };
  onChange: () => Promise<void>;
}

type Notice = { ok: true; message?: string } | Extract<ChangeMembershipResponse, { ok: false }>;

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
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const details = getMembershipDetails(subscription, tier?.displayName);
  const failure = notice?.ok === false ? notice : null;

  const pause = async () => {
    setDialog(null);
    setIsBusy(true);
    const result = await stripeService.pauseMembership();
    if (result.ok) {
      await onChange();
    }
    setNotice(result.ok ? { ok: true, message: membershipLabels.pausePlanned.success } : result);
    setIsBusy(false);
  };

  const keep = async () => {
    setIsBusy(true);
    const result = await stripeService.resumeMembership();
    if (result.ok) {
      await onChange();
    }
    setNotice(result.ok ? { ok: true, message: membershipLabels.pausePlanned.kept } : result);
    setIsBusy(false);
  };

  const resume = async () => {
    setDialog(null);
    setIsBusy(true);
    const result = await stripeService.resumeMembership();
    if (result.ok) {
      await onChange();
    }
    setNotice(result);
    setIsBusy(false);
  };

  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl bg-offwhite p-4 sm:p-6">
      <div className="flex w-full flex-row gap-4">
        <span className={details.state === 'paused' ? 'shrink-0 opacity-40 grayscale' : 'shrink-0'}>
          {tier?.imageUrl && details.state !== 'paused' ? (
            <img src={tier.imageUrl} alt={tier.displayName} className="size-9 object-contain" />
          ) : (
            <SupporterIcon aria-hidden="true" className="size-11 shrink-0" />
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

      {notice?.ok && notice.message && (
        <Alert variant="success">
          <AlertDescription>{notice.message}</AlertDescription>
        </Alert>
      )}

      {failure && (
        <Alert variant="destructive" className="text-left">
          <AlertDescription>
            <p>{failure.error}</p>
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
              {isBusy ? membershipLabels.buttons.pausing : membershipLabels.buttons.pause}
            </Button>
          </>
        )}
        {details.state === 'pausePlanned' && (
          <>
            <Button data-cy="keep-membership" type="button" disabled={isBusy} onClick={keep}>
              {isBusy ? membershipLabels.buttons.resuming : membershipLabels.buttons.keep}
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
                {isBusy ? membershipLabels.buttons.resuming : membershipLabels.buttons.resume}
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
        handleConfirm={pause}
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
        handleConfirm={resume}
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
