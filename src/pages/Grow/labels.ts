export const pageTitle = 'Help grow the community';

export const hero = {
  heading: 'Good things grow together',
  intro: 'The more people who join, the more we can build together.',
};

export const invite = {
  heading: 'Invite someone you know',
  intro:
    'Every new member brings ideas, skills and questions. Send a friend a note from the community.',
};

export const stats = {
  shares: (count: number) =>
    count === 1 ? "You've shared your link once." : `You've shared your link ${count} times.`,
  visits: (count: number) =>
    count === 1 ? 'Your link has been opened once.' : `Your link has been opened ${count} times.`,
};

export const card = {
  greeting: 'Hello!',
  messageLabel: 'Your message',
  message:
    "I've joined a community of people who share projects, research and ideas. I think you'd love it. Come and have a look!",
  messageHint: 'Tap the message to change it.',
  to: 'To: someone you know',
  sharingNote: 'Sharing sends your message and your own link to the community.',
  signedOutSharingNote: 'Sharing sends your message and a link to the community.',
};

export const buttons = {
  shareMessage: 'Share message',
  messageCopied: 'Copied, ready to paste',
  copyLink: 'Copy link',
  linkCopied: 'Copied',
};

export const toasts = {
  copyFailed: "We couldn't copy that. Try again, or copy it by hand.",
};
