export const supporterFormLabels = {
  membership: (siteName: string) => `${siteName} membership`,
  paymentSecurity: 'Your payment is secured by',
  paymentProvider: 'Stripe',
  processing: 'Processing…',
};

export const referralLabels = {
  toggle: 'Do you have a referral code?',
  placeholder: 'Referral code',
  apply: 'Apply',
  checking: 'Checking…',
  applied: 'Applied',
  referredBy: (displayName: string) => `Referred by ${displayName}`,
  remove: 'Remove',
  notFound: 'We could not find that code. Check it or continue without one.',
  rejected: "This code can't be used here. Check it or continue without one.",
  unavailable: 'We could not check your code. Try again or continue without one.',
};

export const thankYouLabels = {
  image: 'Thank you for your support',
};

export const passwordLabels = {
  show: 'Show password',
  hide: 'Hide password',
};
