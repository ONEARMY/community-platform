import { type FormEvent, useState } from 'react';
import { stripeService } from 'src/services/stripeService';
import { Box, Card, Flex, Heading, Input, Text } from 'theme-ui';
import { Button } from '@/components/ui/button';
import EyeIcon from '@/components/ui/icons/eye.svg?react';
import EyeCrossedIcon from '@/components/ui/icons/eye-crossed.svg?react';
import { passwordLabels } from './labels';
import { useSupporterContext } from './SupporterContext';
import { ThankYouEmailPreferences } from './ThankYouEmailPreferences';
import { ThankYouLayout } from './ThankYouLayout';

export const ThankYouLoginForm = () => {
  const { email, stripeCustomerId, previewMode } = useSupporterContext();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (previewMode) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await stripeService.linkExistingAccount({
      email,
      password,
      stripeCustomerId: stripeCustomerId!,
    });

    if (!result.ok) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    setLoggedIn(true);
  };

  if (loggedIn) {
    return <ThankYouEmailPreferences onDone={() => window.location.assign('/settings/account')} />;
  }

  return (
    <ThankYouLayout>
      <Card
        data-cy="supporter-login-form"
        sx={{
          bg: 'white',
          border: '2px solid',
          borderColor: 'black',
          borderRadius: 3,
          px: '20px',
          py: '20px',
          textAlign: 'left',
        }}
      >
        <Flex sx={{ flexDirection: 'column', gap: '20px' }}>
          <Heading as="h2" sx={{ fontSize: '30px' }}>
            Log in to your account
          </Heading>

          <Text sx={{ fontSize: '14px', color: 'grey' }}>
            There is an active One Army account under the email <strong>{email}</strong>. Log in to
            access your perks in the community platform.
          </Text>

          <Box as="form" onSubmit={handleSubmit}>
            <Flex sx={{ flexDirection: 'column', gap: '20px' }}>
              <Flex sx={{ flexDirection: 'column', gap: '10px' }}>
                <Box
                  sx={{
                    position: 'relative',
                    '&:focus-within .floating-label, &.has-value .floating-label': {
                      top: '6px',
                      fontSize: '12px',
                      color: 'grey',
                    },
                  }}
                  className={password ? 'has-value' : undefined}
                >
                  <Text
                    className="floating-label"
                    sx={{
                      position: 'absolute',
                      left: '16px',
                      top: '14px',
                      fontSize: 2,
                      color: 'grey',
                      pointerEvents: 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Password
                  </Text>
                  <Input
                    data-cy="supporter-login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    variant="textarea"
                    sx={{ px: 3, pt: '24px', pb: '8px', pr: '48px' }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? passwordLabels.hide : passwordLabels.show}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex cursor-pointer items-center"
                  >
                    {showPassword ? (
                      <EyeCrossedIcon aria-hidden="true" className="size-6" />
                    ) : (
                      <EyeIcon aria-hidden="true" className="size-6" />
                    )}
                  </button>
                </Box>

                <Text sx={{ fontSize: 1 }}>
                  <a href="/reset-password" style={{ color: 'blue' }}>
                    Forgotten your password?
                  </a>
                </Text>
              </Flex>

              {error && <Text sx={{ color: 'red', fontSize: 1 }}>{error}</Text>}

              <Button
                data-cy="supporter-login-submit"
                type="submit"
                size="lg"
                disabled={isSubmitting || !password}
              >
                {isSubmitting ? 'Logging in…' : 'Log in'}
              </Button>

              <Text sx={{ fontSize: '14px', color: 'grey' }}>
                If something's not right, <a href="/contact">contact us</a>.
              </Text>
            </Flex>
          </Box>
        </Flex>
      </Card>
    </ThankYouLayout>
  );
};
