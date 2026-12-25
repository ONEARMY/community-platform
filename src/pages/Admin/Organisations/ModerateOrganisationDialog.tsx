import type { AdminOrganisation, Moderation } from 'oa-shared';
import { FEEDBACK_REQUIRED, MODERATIONS, ModerationRecord } from 'oa-shared';
import { type FormEvent, useEffect, useState } from 'react';
import { useRevalidator } from 'react-router';
import { useToast } from 'src/common/Toast/useToast';
import { adminLabels } from 'src/pages/Admin/labels';
import { profileService } from 'src/services/profileService';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface IProps {
  organisation: AdminOrganisation | null;
  onOpenChange: (open: boolean) => void;
}

const MODERATION_OPTIONS = MODERATIONS.map((value) => ({
  value,
  label: ModerationRecord[value],
}));

const FEEDBACK_IS_EMAILED = "They'll see this feedback and get an email.";

const EMAIL_HINTS: Record<Moderation, string> = {
  'awaiting-moderation': "They won't get an email for this status.",
  'improvements-needed': FEEDBACK_IS_EMAILED,
  rejected: FEEDBACK_IS_EMAILED,
  accepted: "They'll get an email. It won't include this feedback.",
};

export function ModerateOrganisationDialog({ organisation, onOpenChange }: IProps) {
  const [moderation, setModeration] = useState<Moderation>('awaiting-moderation');
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const revalidator = useRevalidator();
  const toast = useToast();

  useEffect(() => {
    if (organisation) {
      setModeration(organisation.moderation);
      setFeedback(organisation.moderationFeedback ?? '');
    }
  }, [organisation]);

  const isFeedbackRequired = FEEDBACK_REQUIRED.includes(moderation);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!organisation || (isFeedbackRequired && !feedback.trim())) {
      return;
    }

    setSubmitting(true);

    const promise = profileService
      .moderateOrganisation(organisation.id, moderation, feedback)
      .finally(() => setSubmitting(false));

    toast.promise(promise, {
      loading: 'Saving moderation...',
      success: () => {
        onOpenChange(false);
        revalidator.revalidate();
        return 'Moderation saved';
      },
      error: (error) => error.message || 'Something went wrong',
    });
  };

  return (
    <Dialog open={!!organisation} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Moderate {organisation?.displayName}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Label htmlFor="organisation-moderation">Status</Label>
            <Select
              items={MODERATION_OPTIONS}
              value={moderation}
              onValueChange={(value) => setModeration(value as Moderation)}
            >
              <SelectTrigger id="organisation-moderation" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODERATION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {adminLabels.moderationMeanings[moderation]}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="organisation-feedback">
              Feedback {isFeedbackRequired ? '(required)' : '(optional)'}
            </Label>
            <Textarea
              id="organisation-feedback"
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
              placeholder="Notes for the organisation"
              required={isFeedbackRequired}
            />
            <p className="text-sm text-muted-foreground">{EMAIL_HINTS[moderation]}</p>
          </div>

          <p className="text-sm text-muted-foreground">This also updates their map pin.</p>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
