import { signPayload } from '../supabase/functions/resend-webhook/signPayload';

const DEFAULT_URL = 'http://127.0.0.1:54321/functions/v1/resend-webhook';

const main = async () => {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error('RESEND_WEBHOOK_SECRET must be set');
  }

  const [type = 'email.delivered', emailId = crypto.randomUUID()] = process.argv.slice(2);
  const now = new Date().toISOString();

  const payload = JSON.stringify({
    type,
    created_at: now,
    data: {
      email_id: emailId,
      created_at: now,
      from: 'One Army <hello@onearmy.earth>',
      to: ['delivered@resend.dev'],
      subject: 'Test email',
      tags: {
        supabase_project: process.env.SUPABASE_PROJECT ?? 'kong',
        tenant: process.env.TENANT_ID ?? 'precious-plastic',
        category: 'news',
        source_type: 'news',
        source_id: '1',
      },
      ...(type === 'email.bounced' && { bounce: { type: 'Permanent' } }),
    },
  });

  const response = await fetch(process.env.RESEND_WEBHOOK_URL ?? DEFAULT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...signPayload(payload, webhookSecret) },
    body: payload,
  });

  console.log(`${type} for ${emailId}: ${response.status} ${await response.text()}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
