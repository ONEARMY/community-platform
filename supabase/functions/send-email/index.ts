import React from 'react';

import { Webhook } from 'standardwebhooks';
import { Resend } from 'resend';
import { render } from 'react-email';

import { EmailChangeNewEmail } from './_templates/email-change-new.tsx';
import { MagicLinkEmail } from './_templates/magic-link.tsx';
import { ResetPasswordEmail } from './_templates/reset-password.tsx';
import { SignUpEmail } from './_templates/sign-up.tsx';
import { signWebhookHeader } from './signWebhookHeader.ts';
import { getSupabaseProject } from '../_shared/getSupabaseProject.ts';
import { getTenantSettings, hackyWayToGetTenantId } from './getTenantSettings.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2.46.1';

import type { UserEmailData } from 'oa-shared';

const hookSecret = (Deno.env.get('SEND_EMAIL_HOOK_SECRET') as string).replace(
  'v1,whsec_',
  '',
);
const signLocally = Deno.env.get('SIGN_WEBHOOK_LOCALLY') === 'true';
const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);
const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';

type EmailData = {
  email_action_type: string;
  redirect_to?: string;
  token_hash?: string;
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('not allowed', { status: 400 });
  }

  const payload = await req.text();
  const webhook = new Webhook(hookSecret);
  const requestHeaders = Object.fromEntries(req.headers);
  const headers = signLocally
    ? signWebhookHeader(webhook, requestHeaders, payload)
    : requestHeaders;

  try {
    const { email_data, user } = webhook.verify(payload, headers) as {
      email_data: EmailData;
      user: UserEmailData;
    };

    const settings = await getTenantSettings(req, email_data.redirect_to);
    const tenantId = hackyWayToGetTenantId(req.headers, email_data.redirect_to);

    let html;
    let subject: string = '';
    let to = user.email;

    const details = {
      supabaseUrl,
      settings,
      user,
      ...email_data,
    } as any;

    const username = await getUsername(req, user.id);

    switch (email_data.email_action_type) {
      case 'signup': {
        subject = 'Welcome! Please confirm your email';
        details.username = username;

        html = await render(React.createElement(SignUpEmail, details));
        break;
      }
      case 'login': {
        subject = 'Fancy magic link for login!';
        details.username = username;

        html = await render(React.createElement(MagicLinkEmail, details));
        break;
      }
      case 'recovery': {
        subject = 'So you need to reset your password?';
        details.username = username;

        html = await render(React.createElement(ResetPasswordEmail, details));
        break;
      }
      case 'email_change': {
        const newEmail = user['new_email']!;
        subject = "You're changing your email";
        to = newEmail;
        details.username = username;

        html = await render(
          React.createElement(EmailChangeNewEmail, {
            ...details,
            newEmail,
          }),
        );
        break;
      }
      default: {
        throw new Error(`Template not implemented for: ${email_data.email_action_type}`);
      }
    }

    const { error } = await resend.emails.send(
      {
        from: `${settings.messageSignOff} <${settings.emailFrom}>`,
        to,
        subject,
        html,
        tags: [
          { name: 'supabase_project', value: getSupabaseProject(supabaseUrl) },
          ...(tenantId ? [{ name: 'tenant', value: tenantId }] : []),
          { name: 'category', value: `auth_${email_data.email_action_type}` },
          { name: 'auth_user', value: user.id },
        ],
      },
      {
        idempotencyKey: `${email_data.email_action_type}/${crypto.randomUUID()}`,
      },
    );

    if (error) {
      throw error;
    }
  } catch (error: any) {
    console.error(error);
    return new Response(
      JSON.stringify({
        error: {
          http_code: error.code,
          message: error.message,
        },
      }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }

  const responseHeaders = new Headers();
  responseHeaders.set('Content-Type', 'application/json');

  return new Response(JSON.stringify({}), {
    status: 200,
    headers: responseHeaders,
  });
});

async function getUsername(req: Request, authId: string): Promise<string> {
  try {
    const client = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('PUBLISHABLE_KEY') ?? '',
      {
        global: {
          headers: {
            Authorization: req.headers.get('Authorization')!,
          },
        },
      },
    );

    const { data } = await client
      .from('profiles')
      .select('username')
      .eq('auth_id', authId)
      .single();

    return data?.username || 'there';
  } catch {
    return 'there';
  }
}
