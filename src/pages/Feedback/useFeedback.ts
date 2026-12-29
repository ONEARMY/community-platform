import { useContext, useEffect, useState } from 'react';
import { SessionContext } from 'src/pages/common/SessionContext';
import { problemReportService } from 'src/services/problemReportService';
import type { FeedbackResult } from './FeedbackForm';

const LOAD_ERROR = "We couldn't load this form. Refresh the page to try again.";

export const useFeedback = () => {
  const isLoggedIn = Boolean(useContext(SessionContext));
  const [turnstileSiteKey, setTurnstileSiteKey] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<FeedbackResult>();

  useEffect(() => {
    if (isLoggedIn) {
      return;
    }

    problemReportService
      .getTurnstileSiteKey()
      .then(setTurnstileSiteKey)
      .catch(() => setResult({ isSent: false, error: LOAD_ERROR }));
  }, [isLoggedIn]);

  const onSend = async (report: FormData) => {
    setIsSending(true);
    const error = await problemReportService.send(report);
    setIsSending(false);
    setResult({ isSent: !error, error });
  };

  return { isLoggedIn, turnstileSiteKey, isSending, result, onSend };
};
