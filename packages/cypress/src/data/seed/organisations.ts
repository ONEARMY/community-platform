import type { Profile } from 'oa-shared';

type Organisations = {
  [id: string]: Partial<Profile> & {
    email: string;
    password: string;
    username: string;
    displayName: string;
    profileType: string;
  };
};

const organisation = (username: string, displayName: string) => ({
  createdAt: new Date('2026-01-10T10:00:00.000Z'),
  username,
  displayName,
  email: `delivered+${username}@resend.dev`,
  password: 'test1234',
  roles: [],
  about: `${displayName} recycles plastic into new products.`,
  coverImages: [
    {
      id: '',
      path: 'uploads/v3_users/demo_user/images/profile-cover-1.jpg',
      fullPath: 'uploads/v3_users/demo_user/images/profile-cover-1.jpg',
      publicUrl: 'uploads/v3_users/demo_user/images/profile-cover-1.jpg',
    },
  ],
  photo: {
    id: 'string',
    path: 'string',
    fullPath: 'string',
    publicUrl: 'string',
  },
  profileType: 'workspace',
});

export const organisationFromAnotherSite = organisation(
  'org_from_another_site',
  'Org From Another Site',
);

export const organisations: Organisations = {
  toBeAccepted: {
    ...organisation('org_to_be_accepted', 'Org To Be Accepted'),
    moderation: 'awaiting-moderation',
  },
  toBeImproved: {
    ...organisation('org_to_be_improved', 'Org To Be Improved'),
    moderation: 'awaiting-moderation',
  },
  toBeRejected: {
    ...organisation('org_to_be_rejected', 'Org To Be Rejected'),
    moderation: 'awaiting-moderation',
  },
  improvementsNeeded: {
    ...organisation('org_improvements_needed', 'Org Improvements Needed'),
    moderation: 'improvements-needed',
    moderationFeedback: 'Please add a photo of your workspace.',
  },
  rejected: {
    ...organisation('org_rejected', 'Org Rejected'),
    moderation: 'rejected',
    moderationFeedback: 'This is not a plastic recycling organisation.',
  },
  accepted: {
    ...organisation('org_accepted', 'Org Accepted'),
    moderation: 'accepted',
  },
};
