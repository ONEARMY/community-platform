import type { EmailCategory } from 'oa-shared';
import type { ReactNode } from 'react';
import { Resend } from 'resend';

import { logger } from 'src/logger';

type EmailTracking = {
  category: EmailCategory;
  profileId?: number | null;
  sourceType?: string;
  sourceId?: number;
};

const getSupabaseProject = () => new URL(process.env.SUPABASE_API_URL!).hostname.split('.')[0];

export const toResendTags = ({ category, profileId, sourceType, sourceId }: EmailTracking) =>
  Object.entries({
    supabase_project: getSupabaseProject(),
    tenant: process.env.TENANT_ID,
    category,
    profile: profileId,
    source_type: sourceType,
    source_id: sourceId,
  })
    .filter(([, value]) => value)
    .map(([name, value]) => ({ name, value: String(value) }));

export const resendEmailUrl = (id: string) => `https://resend.com/emails/${id}`;

type SendEmailArgs = {
  to: string;
  from: string;
  subject: string;
  emailTemplate: ReactNode;
  tracking: EmailTracking;
  idempotencyKey?: string;
};

export async function sendEmail({
  from,
  to,
  subject,
  emailTemplate,
  tracking,
  idempotencyKey,
}: SendEmailArgs) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  const response = await resend.emails.send(
    {
      from,
      to,
      subject,
      react: emailTemplate,
      tags: toResendTags(tracking),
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
  emails: {
    template: ReactNode;
    to: string;
    tracking: EmailTracking;
    subject?: string;
    headers?: Record<string, string>;
  }[];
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
      tags: toResendTags(email.tracking),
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
