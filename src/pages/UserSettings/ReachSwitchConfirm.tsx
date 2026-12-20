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

const question: Record<EmailReach, { heading: string; detail: string; button: string }> = {
  all: {
    heading: 'Switch to All updates?',
    detail: contentReachSettings.find((setting) => setting.value === 'all')!.description,
    button: 'Switch to All updates',
  },
  important: {
    heading: 'Switch to Big updates?',
    detail: contentReachSettings.find((setting) => setting.value === 'important')!.description,
    button: 'Switch to Big updates',
  },
  none: {
    heading: 'Switch to no news updates?',
    detail: "You'll still get emails about comments, replies and research you follow.",
    button: 'Switch to no news updates',
  },
};

const switched: Record<EmailReach, { heading: string; detail: string }> = {
  all: {
    heading: "You'll now get every update",
    detail: 'Including the small updates in between.',
  },
  important: {
    heading: "You'll only get the big updates now",
    detail: 'No small updates in between.',
  },
  none: {
    heading: "You won't get news updates now",
    detail: 'You can still read every update on the platform.',
  },
};

const undoLabel: Record<EmailReach, string> = {
  all: 'Undo: keep getting every update',
  important: 'Undo: back to big updates only',
  none: 'Undo: back to no news updates',
};

const already: Record<EmailReach, string> = {
  all: "You're already on All updates",
  important: "You're already on Big updates",
  none: 'You already have no news updates',
};

export const ReachSwitchConfirm = ({ userCode, reach, source, onInvalidCode }: IProps) => {
  const toast = useToast();
  const [step, setStep] = useState<Step>('loading');
  const [saving, setSaving] = useState(false);
  const [previous, setPrevious] = useState<EmailReach>('important');

  useEffect(() => {
    notificationsPreferencesViaEmailService.getPreferences(userCode).then((preferences) => {
      if (!preferences) {
        onInvalidCode();
        return;
      }
      const current = emailReachOf(preferences.contentReach);
      setPrevious(current);
      setStep(current === reach ? 'already' : 'confirm');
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
          <h1 className="font-heading text-2xl">{question[reach].heading}</h1>
          <p className="text-muted-foreground">{question[reach].detail}</p>
          <Button
            size="lg"
            data-cy="reach-switch-confirm"
            disabled={saving}
            onClick={() => save(reach, 'switched')}
          >
            {question[reach].button}
          </Button>
        </>
      )}

      {step === 'already' && (
        <>
          <h1 className="font-heading text-2xl">{already[reach]}</h1>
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
            {undoLabel[previous]}
          </Button>
        </>
      )}

      {step === 'undone' && (
        <>
          <h1 className="font-heading text-2xl">
            {previous === 'none' ? 'Back to no news updates' : `Back to ${labelOf(previous)}`}
          </h1>
          <p className="text-muted-foreground">Nothing else has changed.</p>
        </>
      )}

      {allSettings}
    </div>
  );
};
