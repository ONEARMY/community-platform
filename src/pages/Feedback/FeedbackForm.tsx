import { useEffect, useId, useState } from 'react';
import { Field, Form } from 'react-final-form';
import { TextareaField } from 'src/common/Form/Textarea.field';
import { TextInputField } from 'src/common/Form/TextInput.field';
import {
  getScreenshotsError,
  MAX_SCREENSHOTS,
  MAX_SCREENSHOTS_MB,
  REPORT_DETAILS_MAX_LENGTH,
  REPORT_REASONS,
  type ReportReason,
} from 'src/services/problemReports';
import { required, validateEmail } from 'src/utils/validators';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { MultipleImageInput } from '@/components/ui/multiple-image-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Turnstile } from '@/components/ui/turnstile';
import { reportReasonLabels } from './labels';

interface FeedbackValues {
  email?: string;
  reason: ReportReason;
  details: string;
}

interface Screenshot {
  file: File;
  id: string;
  path: string;
  fullPath: string;
  publicUrl: string;
}

export interface FeedbackResult {
  isSent: boolean;
  error: string | null;
}

export interface FeedbackFormProps {
  page: string;
  isLoggedIn: boolean;
  turnstileSiteKey: string | null;
  isSending: boolean;
  result?: FeedbackResult;
  onSend: (report: FormData) => void;
}

const CONTACT_EMAIL = 'platform@onearmy.earth';

const REASON_OPTIONS = REPORT_REASONS.map((value) => ({ value, label: reportReasonLabels[value] }));

const checkEmail = (value: string) =>
  validateEmail(value) ? 'Add your email address, like name@example.com.' : undefined;

const toScreenshot = (file: File): Screenshot => {
  const publicUrl = URL.createObjectURL(file);

  return { file, id: publicUrl, path: publicUrl, fullPath: publicUrl, publicUrl };
};

export function FeedbackForm({
  page,
  isLoggedIn,
  turnstileSiteKey,
  isSending,
  result,
  onSend,
}: FeedbackFormProps) {
  const id = useId();
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [screenshotsError, setScreenshotsError] = useState<string | null>(null);
  const [token, setToken] = useState('');
  const [isTokenMissing, setIsTokenMissing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (result?.error) {
      setToken('');
      setAttempt((current) => current + 1);
    }
  }, [result]);

  const addScreenshots = (files: File[]) => {
    const error = getScreenshotsError([...screenshots.map(({ file }) => file), ...files]);
    setScreenshotsError(error ?? null);

    if (!error) {
      setScreenshots([...screenshots, ...files.map(toScreenshot)]);
    }
  };

  const removeScreenshot = (index: number) => {
    URL.revokeObjectURL(screenshots[index].publicUrl);
    setScreenshots(screenshots.filter((_, current) => current !== index));
    setScreenshotsError(null);
  };

  const onSubmit = (values: FeedbackValues) => {
    if (!isLoggedIn && !token) {
      setIsTokenMissing(true);
      return;
    }

    const report = new FormData();
    report.set('reason', values.reason);
    report.set('page', page);
    report.set('details', values.details);

    if (!isLoggedIn) {
      report.set('email', values.email ?? '');
      report.set('cf-turnstile-token', token);
    }

    for (const { file } of screenshots) {
      report.append('screenshots', file);
    }

    onSend(report);
  };

  return (
    <Form<FeedbackValues>
      onSubmit={onSubmit}
      render={({ handleSubmit }) => (
        <form noValidate onSubmit={handleSubmit} data-cy="feedback-form">
          <div className="flex flex-col gap-4">
            {!isLoggedIn && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`${id}-email`}>Your email</Label>
                <Field
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  autoComplete="email"
                  component={TextInputField}
                  validate={checkEmail}
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-reason`}>Reason</Label>
              <Field name="reason" validate={required}>
                {({ input, meta }) => (
                  <div className="flex flex-col gap-1">
                    {meta.error && meta.touched && (
                      <p className="text-sm text-destructive">{meta.error}</p>
                    )}
                    <Select
                      items={REASON_OPTIONS}
                      value={input.value || null}
                      onValueChange={input.onChange}
                    >
                      <SelectTrigger
                        id={`${id}-reason`}
                        className="w-full"
                        aria-invalid={Boolean(meta.error && meta.touched)}
                      >
                        <SelectValue placeholder="Choose a reason" />
                      </SelectTrigger>
                      <SelectContent>
                        {REASON_OPTIONS.map(({ value, label }) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </Field>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm leading-none font-medium">Page</span>
              <p className="line-clamp-2 text-sm wrap-anywhere text-muted-foreground" title={page}>
                {page}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-details`}>Details</Label>
              <p id={`${id}-details-help`} className="text-sm text-muted-foreground">
                What did you do, and what happened?
              </p>
              <Field
                id={`${id}-details`}
                name="details"
                rows={5}
                maxLength={REPORT_DETAILS_MAX_LENGTH}
                aria-describedby={`${id}-details-help`}
                component={TextareaField}
                validate={required}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm leading-none font-medium">Screenshots (optional)</span>
              <p className="text-sm text-muted-foreground">
                Up to {MAX_SCREENSHOTS} images, {MAX_SCREENSHOTS_MB}MB in total.
              </p>
              {screenshotsError && (
                <p role="alert" className="text-sm text-destructive">
                  {screenshotsError}
                </p>
              )}
              <MultipleImageInput
                images={screenshots}
                maxImages={MAX_SCREENSHOTS}
                buttonLabel="Add screenshots"
                onFilesSelect={addScreenshots}
                onDelete={removeScreenshot}
                onError={setScreenshotsError}
              />
            </div>

            {!isLoggedIn && (
              <div className="flex flex-col gap-1.5">
                {isTokenMissing && !token && (
                  <p role="alert" className="text-sm text-destructive">
                    Finish this check, then send your report.
                  </p>
                )}
                {turnstileSiteKey && (
                  <Turnstile key={attempt} siteKey={turnstileSiteKey} onVerify={setToken} />
                )}
              </div>
            )}

            {result?.error && (
              <Alert variant="destructive">
                <AlertDescription>{result.error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full justify-center"
              disabled={isSending}
              data-cy="submit"
            >
              {isSending ? 'Sending…' : 'Send report'}
            </Button>

            <p className="text-sm text-muted-foreground">
              You can also email us at{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-3">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </div>
        </form>
      )}
    />
  );
}
