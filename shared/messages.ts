// HACK - in order to be able to lookup any key in `getFriendlyMessage` we need to include
// a random key so that full typing can't be inferred (leads to index signature error)
const randomKey = Math.random().toString();

// set of mappings to use for system->friendly messages
// some are pulled from error messages, others are hardcoded into the platform but kept
// here to make easier to change in the future
export const FRIENDLY_MESSAGES = {
  '': '',
  'auth/argument-error': 'Please provide a valid email',
  'auth/email-already-in-use': 'The email address is already in use',
  'auth/email-changed': "We've sent you an email. Click the link in it to confirm your new email.",
  'auth/invalid-email': "That doesn't look like an email address. Check it and try again.",
  'auth/password-changed': 'Password changed. Use it next time you log in.',
  'auth/user-not-found': 'No account found, typo maybe?',
  'auth/wrong-password': 'Password does not match the user account',
  'auth/email-not-confirmed':
    "Your email address isn't confirmed yet. Check your inbox, or request a new confirmation email.",
  'auth/confirmation-resent': 'Confirmation email sent, check your inbox (and spam folder).',
  'auth/confirmation-link-requested':
    'If that address has an unconfirmed account, a new link is on its way. Check your inbox (and spam folder).',
  'auth/resend-rate-limited': 'Please wait a minute before requesting another link.',
  'auth/resend-failed': "We couldn't send a new link right now. Please try again in a moment.",
  'generic-error':
    "We couldn't complete your registration. If you already have an account, try logging in or resetting your password.",
  'supporter/already-subscribed': 'You already have a membership. Thanks for your support.',
  'supporter/region-blocked': "Supporter memberships aren't available in your region.",
  'supporter/no-membership':
    "We couldn't find a membership on your account. If that seems wrong, let us know.",
  'supporter/not-pausable':
    "You can't pause your membership right now. It's already paused, or due to pause or end.",
  'supporter/not-paused': "Your membership isn't paused, so there's nothing to resume.",
  'supporter/resume-payment-incomplete':
    "We couldn't take your payment yet. Finish paying on the payment page to resume your membership.",
  'supporter/resume-no-payment-method':
    "You don't have a payment method saved. Add one in Manage subscription, then try again.",
  'supporter/membership-change-failed':
    "We couldn't update your membership. Try again in a minute. If it keeps failing, let us know.",
  required: 'Required field',
  'reset email sent': 'Reset email sent, check your inbox/spam',
  'profile saved': 'Profile Saved',
  'sign-up/email-required': 'Enter your email address.',
  'sign-up/password-short': 'Password must be at least 6 characters',
  'sign-up/password-required': 'Enter a password.',
  'sign-up/password-mismatch': "The passwords don't match. Try typing them again.",
  'sign-up/password-weak': "Your password isn't strong enough, try something else?",
  'sign-up/captcha-required': 'Please complete the verification challenge',
  'sign-up/terms': 'Tick the box to agree to the terms.',
  'sign-up/username-short': 'Username must be at least 2 characters',
  'sign-up/username-taken': 'Oh wow, that username is already taken!',
  'sign-up/username-required': 'Username required, like, who are you?',
  [randomKey]: randomKey,
};

/**
 * Conversion for default error messages.
 * @param systemMessage - the message text for lookup in the table.
 * This can either be a status code or full message (depending on how saved above)
 */
export const getFriendlyMessage = (systemMessage = '') => {
  const messageKey = systemMessage.toLowerCase();
  if (Object.hasOwn(FRIENDLY_MESSAGES, messageKey)) {
    return FRIENDLY_MESSAGES[messageKey];
  } else {
    return systemMessage;
  }
};
