export const emailGuideQuestions = {
  readers: 'Who can read it?',
  reach: 'How big is the update?',
};

export const emailGuideReaders = {
  members: 'Members only',
  everyone: 'Everyone',
};

export const emailGuideReachNames = {
  important: 'Big update',
  all: 'Small update',
  none: 'No email',
};

export const emailGuideLegend = {
  email: 'Receives an email',
  notification: 'Receives an in-app notification',
  read: 'Can read it on the website',
  preview: 'Sees a blurred preview on the website',
};

export const emailGuideLabels = {
  typicalPosts: 'Typical posts',
  goal: 'Goal',
  emailReach: 'Email reach',
  note: 'The reach bar shows reach relative to the other options. It is not a count.',
};

export type EmailGuideAudience = keyof typeof emailGuideLegend;

export interface EmailGuideCell {
  typicalPosts: string;
  goal?: string;
  email: string;
  notification: string;
  read: string;
  preview?: string;
  reach: number;
}

export interface EmailGuideRow {
  reach: keyof typeof emailGuideReachNames;
  description: string;
  members: EmailGuideCell;
  everyone: EmailGuideCell;
}

export const emailGuide: EmailGuideRow[] = [
  {
    reach: 'important',
    description: 'Emailed to every reader',
    members: {
      typicalPosts: 'The monthly update, about what happened this month, usually a video',
      goal: 'keep members',
      email: 'All members (who opt-in)',
      notification: 'All members',
      read: 'All members',
      preview: 'Everyone else',
      reach: 3,
    },
    everyone: {
      typicalPosts: 'A video that works for anyone, a recap, the year report',
      goal: 'grow members',
      email: 'All (who opt-in)',
      notification: 'All',
      read: 'Anyone',
      reach: 4,
    },
  },
  {
    reach: 'all',
    description: 'Emailed only to readers who chose all updates',
    members: {
      typicalPosts: 'Weekly images, R&D progress, tests',
      goal: 'keep the biggest fans close',
      email: 'Members (who chose all updates)',
      notification: 'All members',
      read: 'All members',
      preview: 'Everyone else',
      reach: 1,
    },
    everyone: {
      typicalPosts: 'Public work in progress. Rare for now',
      goal: 'show the work as it happens',
      email: 'All (who opt-in)',
      notification: 'All',
      read: 'Anyone',
      reach: 2,
    },
  },
  {
    reach: 'none',
    description: 'Only an in-app notification. Not recommended for regular posts.',
    members: {
      typicalPosts: 'A members post for the archive, or one already sent with another tool',
      email: 'Nobody',
      notification: 'All members',
      read: 'All members',
      preview: 'Everyone else',
      reach: 0,
    },
    everyone: {
      typicalPosts: 'Something you forgot to post at the time, or already announced elsewhere',
      email: 'Nobody',
      notification: 'All members and free followers',
      read: 'Anyone',
      reach: 0,
    },
  },
];
