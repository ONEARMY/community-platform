import { createHmac, randomUUID } from 'node:crypto';

type StripeEventType =
  | 'customer.subscription.created'
  | 'customer.subscription.deleted'
  | 'invoice.payment_succeeded';

export type StripeEvent = {
  type: StripeEventType;
  object: Record<string, unknown>;
};

const sign = (body: string, secret: string) => {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  return `t=${timestamp},v1=${signature}`;
};

export const sendStripeEvent = async (
  { type, object }: StripeEvent,
  siteUrl: string,
  secret: string,
) => {
  const body = JSON.stringify({
    id: `evt_test_${randomUUID()}`,
    object: 'event',
    type,
    livemode: false,
    data: { object },
  });

  const response = await fetch(`${siteUrl}/api/stripe/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'stripe-signature': sign(body, secret) },
    body,
  });

  if (!response.ok) {
    throw new Error(`The app refused the ${type} event: ${response.status}`);
  }
};
