export const emailPreferences = {
  heading: 'Get our news right in your email',
  subtitle: 'Let us know how often you want to receive our updates.',
  submit: 'Save and continue',
  options: {
    all: {
      title: 'Keep me close',
      description: 'Notify me on all posts as they happen.',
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
  invalidCredentials: 'Invalid email or password.',
};
