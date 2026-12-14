export const emailPreferences = {
  invalidLinkHelp:
    'Click a link in a notification email again. If that does not work, report the problem.',
  heading: 'Get our news by email',
  subtitle: 'How often do you want to hear from us?',
  submit: 'Save and continue',
  options: {
    all: {
      title: 'Keep me close',
      description: 'Email me about every post as it happens.',
    },
    important: {
      title: 'Big updates',
      description: 'Major posts only, like new versions or annual reports.',
    },
    none: {
      title: 'No emails',
      description: "I'll check the platform when I want updates.",
    },
  },
  toast: {
    loading: 'Saving your email preferences…',
    success: 'Preferences saved. You can change them any time in settings.',
    error: "We couldn't save your preferences. Try again.",
  },
};

export const logInErrors = {
  invalidCredentials: "That email and password don't match. Try again.",
};

export const signUpFormLabels = {
  password: 'Password',
  confirmPasswordTitle: 'Confirm password',
  confirmPassword: 'Confirm your password',
  agreeTo: 'I agree to the',
  terms: 'Terms of Service',
  and: 'and',
  privacy: 'Privacy Policy',
};
