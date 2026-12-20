import { contentReachSettings, type EmailReach, emailReachOf } from 'oa-shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useToast } from 'src/common/Toast';
import { notificationsPreferencesViaEmailService } from 'src/services/notificationsPreferencesViaEmailService';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface IProps {
  userCode: string;
  reach: EmailReach;
  source?: string;
  onInvalidCode: () => void;
}

type Step = 'loading' | 'confirm' | 'already' | 'switched' | 'undone';

const labelOf = (reach: EmailReach) =>
  contentReachSettings.find((setting) => setting.value === reach)!.preferencesLabel;

const otherReach = (reach: EmailReach): EmailReach => (reach === 'all' ? 'important' : 'all');

const switched: Record<EmailReach, { heading: string; detail: string; undo: string }> = {
  all: {
    heading: "You'll now get every update",
    detail: 'Including the small updates in between.',
    undo: 'Undo: back to big updates only',
  },
  important: {
    heading: "You'll only get the big updates now",
    detail: 'No small updates in between.',
    undo: 'Undo: keep getting every update',
  },
};

export const ReachSwitchConfirm = ({ userCode, reach, source, onInvalidCode }: IProps) => {
  const toast = useToast();
  const [step, setStep] = useState<Step>('loading');
  const [saving, setSaving] = useState(false);
  const label = labelOf(reach);
  const previous = otherReach(reach);

  useEffect(() => {
    notificationsPreferencesViaEmailService.getPreferences(userCode).then((preferences) => {
      if (!preferences) {
        onInvalidCode();
        return;
      }
      setStep(emailReachOf(preferences.contentReach) === reach ? 'already' : 'confirm');
    });
  }, [userCode, reach]);

  const save = async (choice: EmailReach, next: Step) => {
    setSaving(true);
    try {
      await notificationsPreferencesViaEmailService.setReach(userCode, choice, source);
      setStep(next);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const allSettings = (
    <Link
      to={`/email-preferences?code=${userCode}`}
      data-cy="reach-all-settings"
      className="text-sm underline"
    >
      See all your email settings
    </Link>
  );

  if (step === 'loading') {
    return (
      <div className="flex justify-center p-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div data-cy="reach-switch" className="flex flex-col gap-4 text-center">
      {step === 'confirm' && (
        <>
          <h1 className="font-heading text-2xl">{`Switch to ${label}?`}</h1>
          <p className="text-muted-foreground">
            {contentReachSettings.find((setting) => setting.value === reach)!.description}
          </p>
          <Button
            size="lg"
            data-cy="reach-switch-confirm"
            disabled={saving}
            onClick={() => save(reach, 'switched')}
          >
            {`Switch to ${label}`}
          </Button>
        </>
      )}

      {step === 'already' && (
        <>
          <h1 className="font-heading text-2xl">{`You're already on ${label}`}</h1>
          <p className="text-muted-foreground">Nothing has changed.</p>
        </>
      )}

      {step === 'switched' && (
        <>
          <h1 className="font-heading text-2xl">{switched[reach].heading}</h1>
          <p className="text-muted-foreground">{switched[reach].detail}</p>
          <Button
            size="lg"
            variant="outline"
            data-cy="reach-switch-undo"
            disabled={saving}
            onClick={() => save(previous, 'undone')}
          >
            {switched[reach].undo}
          </Button>
        </>
      )}

      {step === 'undone' && (
        <>
          <h1 className="font-heading text-2xl">{`Back to ${labelOf(previous)}`}</h1>
          <p className="text-muted-foreground">Nothing else has changed.</p>
        </>
      )}

      {allSettings}
    </div>
  );
};
