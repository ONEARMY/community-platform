import { shortFormatNumber } from 'src/utils/helpers';

export const pageTitle = 'Help grow the community';

export const hero = {
  heading: 'Good things grow together',
  intro: 'The more people who join, the more we can build together.',
  ambassadorIntro:
    'The more people who join, the more we can build together. Invite someone, then see what comes from it.',
};

export const invite = {
  heading: 'Invite someone you know',
  intro:
    'Every new person brings ideas, skills and questions. Send a friend a note from the community.',
};

export const linkOpens = {
  summary: (visits: number) =>
    `Your link has been opened ${visits === 1 ? 'once' : `${shortFormatNumber(visits)} times`}.`,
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

export const results = {
  pass: 'Ambassador pass',
  unclaimed: 'Unclaimed',
  heading: 'See what your invites bring',
  emptyHeading: 'It starts with one invite',
  opened: (count: number) => (count === 1 ? 'link open' : 'link opens'),
  openedEmpty: 'Someone opens your link',
  members: (count: number) => `became ${count === 1 ? 'a member' : 'members'}`,
  membersEmpty: 'They become a member',
  points: (count: number) => `${count === 1 ? 'point' : 'points'}, one per month of support`,
  pointsEmpty: 'You earn a point for every month they support us',
  note: 'Points are added once a payment has gone through.',
  openedNote: 'Nice, people are opening your link.',
  emptyNote: 'Your numbers show up here as soon as someone opens your link.',
};

export const buttons = {
  invite: 'Invite someone',
  results: 'See your results',
  becomeAmbassador: 'Become an ambassador',
  logIn: 'Log in to get your link',
  shareMessage: 'Share message',
  messageCopied: 'Copied, ready to paste',
  copyLink: 'Copy link',
  linkCopied: 'Copied',
};

export const toasts = {
  copyFailed: "We couldn't copy that. Try again, or copy it by hand.",
};
