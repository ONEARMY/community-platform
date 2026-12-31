import pkg from 'jsonwebtoken';
import type { SubscribableContentTypes } from 'oa-shared';

const key = process.env.TOKEN_SECRET as string;

const generate = (profileId: number, profileCreatedAt: string) => {
  return pkg.sign(
    {
      profileId,
      profileCreatedAt,
    },
    key,
  );
};

const verify = (code: string): string | pkg.JwtPayload => {
  return pkg.verify(code, key);
};

interface SubscriptionToken {
  profileId: number;
  profileCreatedAt: string;
  tenantId: string;
  type: SubscribableContentTypes;
  id: number;
}

const subscriptionTypes: SubscribableContentTypes[] = [
  'comments',
  'questions',
  'projects',
  'research',
  'research_updates',
  'news',
];

const generateSubscription = (
  profileId: number,
  profileCreatedAt: string,
  subscription: { type: SubscribableContentTypes; id: number },
) =>
  pkg.sign(
    {
      subscription: {
        profileId,
        profileCreatedAt,
        tenantId: process.env.TENANT_ID,
        ...subscription,
      },
    },
    key,
  );

const verifySubscription = (code: string): SubscriptionToken => {
  const decoded = verify(code);
  const subscription =
    typeof decoded === 'object'
      ? (decoded.subscription as SubscriptionToken | undefined)
      : undefined;
  if (
    !subscription ||
    !Number.isSafeInteger(subscription.profileId) ||
    subscription.profileId <= 0 ||
    typeof subscription.profileCreatedAt !== 'string' ||
    !subscription.profileCreatedAt ||
    !subscription.tenantId ||
    subscription.tenantId !== process.env.TENANT_ID ||
    !subscriptionTypes.includes(subscription.type) ||
    !Number.isSafeInteger(subscription.id) ||
    subscription.id <= 0
  ) {
    throw new Error('Invalid subscription code');
  }
  return subscription;
};

export const tokens = { generate, verify, generateSubscription, verifySubscription };
