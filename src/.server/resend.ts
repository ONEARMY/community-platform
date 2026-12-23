import type { ReactNode } from 'react';
import { Resend } from 'resend';

import { logger } from 'src/logger';

type SendEmailArgs = {
  to: string;
  from: string;
  subject: string;
  emailTemplate: ReactNode;
  idempotencyKey?: string;
};

export async function sendEmail({
  from,
  to,
  subject,
  emailTemplate,
  idempotencyKey,
}: SendEmailArgs) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  const response = await resend.emails.send(
    {
      from,
      to,
      subject,
      react: emailTemplate,
    },
    {
      idempotencyKey: idempotencyKey ?? crypto.randomUUID(),
    },
  );

  return { error: response.error?.message };
}

type SendEmailsArgs = {
  from: string;
  subject: string;
  emails: { template: ReactNode; to: string; subject?: string; headers?: Record<string, string> }[];
};

export async function sendBatchEmails({ from, subject, emails }: SendEmailsArgs) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  let error: string | undefined;

  // Batches of 100 emails
  // https://api.resend.com/emails/batch
  for (let i = 0; i < emails.length; i += 100) {
    const batch = emails.slice(i, i + 100);
    const emailsToSend = batch.map((email) => ({
      from,
      to: email.to,
      subject: email.subject ?? subject,
      react: email.template,
      headers: email.headers,
    }));

    if (i > 0) {
      // To avoid hitting rate limits (10 req/second)
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    try {
      const batchResult = await resend.batch.send(emailsToSend, {
        idempotencyKey: crypto.randomUUID(),
      });

      if (batchResult.error) {
        logger.error('Error sending batch emails:', batchResult.error);
        error = batchResult.error.message;
      }
    } catch (cause) {
      logger.error('Error sending batch emails:', cause);
      error = cause instanceof Error ? cause.message : String(cause);
    }
  }

  return { error };
}
