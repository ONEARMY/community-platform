export const buttons = {
  deleteAccount: 'Delete account',
  impact: {
    create: 'Add data now',
    edit: 'Edit data',
    save: 'Save impact data',
  },
  guidelines: 'Check out our guidelines',
  change: 'Change',
  saveFocus: 'Save focus',
  manageSubscription: 'Manage subscription',
  pauseMembership: 'Pause membership',
  resumeMembership: 'Resume membership',
  keepMembership: 'Keep my membership',
  completePayment: 'Complete payment',
  pausing: 'Pausing…',
  resuming: 'Resuming…',
  redirecting: 'Redirecting…',
  editPin: 'Save map pin',
  removePin: 'Remove map pin',
  save: 'Save profile',
  saveAndResend: 'Save profile and resend the application',
  submitNewEmail: 'Save new email address',
  submitNewPassword: 'Save new password',
};

export const fields = {
  activities: {
    description: 'Choose your main activity. Not sure?',
    error: 'Please select a focus',
    title: 'What is your main activity?',
  },
  about: {
    title: 'Tell us a bit about yourself',
    placeholder:
      "Tell us what you do and who you are. Write in English, or we can't approve your profile.",
  },
  country: {
    title: 'Country',
    placeholder: 'Select your country',
    description:
      "Thought about adding yourself to our map? If you do, we'll automatically set this field.",
  },
  coverImages: {
    description:
      'Shown at the top of your profile. They help us review your account. Show your space in the first image. Best size is 1920x1080.',
    title: 'Cover images',
  },
  userImage: {
    description: 'Visible on your profile and comments, best to upload as a square image.',
    title: 'Avatar',
  },
  deleteAccount: {
    description: 'Once deleted, your account cannot be recovered.',
    title: 'Delete account',
  },
  displayName: {
    title: 'Display name',
    description: 'Shown on your profile. You can use spaces.',
  },
  email: {
    title: 'Current email address',
  },
  emailNotifications: {
    description: "We'll email you about notifications you've missed.",
    title: 'Email notifications',
  },
  impact: {
    description:
      'Add data about your recycling work. Together, we show what small-scale recycling can do.',
    title: 'Positive impact',
  },
  website: {
    title: 'Website',
  },
  location: {
    error: 'Please select your location',
    title: 'Your location (flag)',
  },
  newEmail: {
    placeholder: 'New email address',
    title: 'New email address',
  },
  newPassword: {
    title: 'New password',
    placeholder: 'New password',
  },
  oldPassword: {
    title: 'Old password',
    placeholder: 'Old password',
  },
  password: {
    title: 'Password',
  },
  publicContentPreference: {
    title: 'Contact preference',
    description:
      "Can people contact you? We'll email you their messages, whatever your notification settings.",
    placeholder: 'I want people to be able to contact me',
  },
  repeatNewPassword: {
    title: 'Repeat new password',
    placeholder: 'Repeat new password',
  },
  userName: {
    title: 'Username',
    description: "Your unique name, used in your profile link. You can't change it later.",
  },
  tags: {
    description: 'What are your main activities? Choose up to five.',
    title: 'Tags',
  },
  visitorDetails: {
    title: 'Visitor details',
    placeholder: 'Optional. Tell people when or how to reach you, or when your status will change.',
  },
  visitorPolicy: {
    title: 'Visitor policy',
  },
  visitorPreference: {
    title: 'Show my visitor policy',
    description:
      'Shown on your public profile. Add opening hours, conditions or other details below.',
  },
};

export const form = {
  saveNotificationPreferences: "Preferences saved. We'll email you based on these.",
};

type OrganisationModerationMessage = {
  title: string;
  body: string;
  bodyWithoutFeedback?: string;
  feedbackHeading?: string;
  contactPrefix: string;
  afterContact?: string;
  background: 'softblue' | 'softorange';
};

export const organisationModeration: Record<
  'awaiting-moderation' | 'improvements-needed',
  OrganisationModerationMessage
> = {
  'awaiting-moderation': {
    title: 'Your application as an organisation is being reviewed.',
    body: 'Reviews are done by humans, so this can take up to 3 days. Until then, only you can see your profile. Thanks for your patience.',
    contactPrefix: 'If something is wrong, contact us at',
    background: 'softblue',
  },
  'improvements-needed': {
    title: 'Your application as an organisation needs changes.',
    body: 'Make the changes below, save your profile and send your application again.',
    bodyWithoutFeedback:
      'Check your email to see what the moderator needs. Then make the changes below, save your profile and send your application again.',
    feedbackHeading: 'Moderator feedback',
    contactPrefix: "Didn't get a message from a moderator? Contact us at",
    afterContact: "Until it's approved, only you can see your profile.",
    background: 'softorange',
  },
};

export const completeProfileLabels = {
  heading: 'Complete your profile',
};

export const settingsToasts = {
  savingNotifications: 'Saving your notification preferences…',
  unsubscribing: 'Unsubscribing…',
};

export const accountLabels = {
  password: 'Password',
};

export const membership = {
  heading: 'Your supporter membership',
  active: {
    status: 'Active',
    text: 'Update your payment method, see invoices or cancel under Manage subscription. Need a break? You can pause instead.',
  },
  pausePlanned: {
    status: (date: string) => `Pauses on ${date}`,
    line: (tier: string | undefined, date: string) =>
      tier ? `${tier} · active until ${date}` : `Active until ${date}`,
    text: "You keep your badge until then, and we won't charge you again. Changed your mind? Keep your membership and nothing changes.",
    cancelInstead:
      'Want to cancel instead? Keep your membership first, then cancel under Manage subscription.',
    success: 'Pause planned. Thanks for your support so far.',
    kept: 'Pause cancelled. Your membership stays active.',
  },
  paused: {
    status: 'Paused',
    line: (date: string) => `Paused since ${date}`,
    text: "We aren't charging you, and your supporter badge is off your profile. Resume any time to get your badge back.",
  },
  setToEnd: {
    status: (date: string) => `Ends ${date}`,
    line: (tier: string | undefined, date: string) =>
      tier
        ? `${tier} · your support continues until ${date}`
        : `Your support continues until ${date}`,
    text: 'Changed your mind? You can renew under Manage subscription. Want a break instead? Renew first, then pause it here.',
  },
  confirmPause: {
    title: 'Pause your membership?',
    intro: "Everyone needs a break sometimes. Here's what happens:",
    points: [
      'Nothing changes until your next renewal date. You keep your membership and badge until then.',
      "On that date your membership pauses. We won't charge you while it's paused.",
      "We'll remove your supporter badge from your profile while it's paused.",
      'Change your mind before then? Keep your membership and nothing changes.',
      "Resume any time after that. We'll take a payment, and your renewal date moves to that day.",
    ],
    cancel: 'Keep it active',
    confirm: 'Pause membership',
  },
  confirmResume: {
    title: 'Resume your membership?',
    points: [
      "We'll take your next payment today.",
      'Your renewal date moves to today.',
      "We'll add your supporter badge back when the payment is complete.",
      'If the payment fails, your membership stays paused.',
    ],
    cancel: 'Not yet',
    confirm: 'Resume and pay',
  },
  paymentPending: 'Your membership stays paused until the payment is complete.',
};
