import { createHmac } from 'node:crypto';

export const signPayload = (payload: string, webhookSecret: string): Record<string, string> => {
  const id = `msg_${crypto.randomUUID()}`;
  const timestamp = `${Math.floor(Date.now() / 1000)}`;
  const key = Buffer.from(webhookSecret.replace('whsec_', ''), 'base64');
  const signature = createHmac('sha256', key)
    .update(`${id}.${timestamp}.${payload}`)
    .digest('base64');

  return {
    'svix-id': id,
    'svix-timestamp': timestamp,
    'svix-signature': `v1,${signature}`,
  };
};
