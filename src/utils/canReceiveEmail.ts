const TEST_EMAIL_DOMAINS = ['@example.com', '@test.com', '@resend.dev'];

export const canReceiveEmail = <T extends { email?: string | null; is_unsubscribed?: boolean }>(
  subscriber: T,
): subscriber is T & { email: string } =>
  !subscriber.is_unsubscribed &&
  !!subscriber.email &&
  !TEST_EMAIL_DOMAINS.some((domain) => subscriber.email!.endsWith(domain));
