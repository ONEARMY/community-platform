import { createClient } from 'jsr:@supabase/supabase-js@2.46.1';
import { Resend } from 'resend';

import { handleResendRequest } from './handleResendEvent.ts';

const webhookSecret = Deno.env.get('RESEND_WEBHOOK_SECRET') as string;
const resend = new Resend(Deno.env.get('RESEND_API_KEY') as string);
const client = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

Deno.serve((req) =>
  handleResendRequest(
    req,
    (options) => resend.webhooks.verify({ ...options, webhookSecret }),
    client,
  ),
);
