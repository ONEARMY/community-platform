import { TURNSTILE_TEST_SITE_KEY } from '@/components/ui/turnstile';
import { getSecret } from './secretsService.server';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TEST_SECRET_KEY = '1x0000000000000000000000000000000AA';

export const getTurnstileSiteKey = () => getSecret('TURNSTILE_SITE_KEY', TURNSTILE_TEST_SITE_KEY);

export const isTurnstileTokenValid = async (token: string) => {
  const siteKey = await getTurnstileSiteKey();
  const secret =
    siteKey === TURNSTILE_TEST_SITE_KEY
      ? TURNSTILE_TEST_SECRET_KEY
      : await getSecret('TURNSTILE_SECRET_KEY');

  const response = await fetch(VERIFY_URL, {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token }),
  });
  const result = await response.json();

  return result.success === true;
};
