import type { ILabels } from 'src/common/Form/types';

export const buttons = {
  deletion: {
    text: 'Delete this news',
    confirm: 'Delete',
    message: "Delete this news post? This can't be undone.",
  },
  publish: 'Publish',
  update: 'Update',
};

export const headings = {
  create: 'Add news',
  edit: 'Edit your news',
  greeting: 'Hello',
  welcome: 'Welcome to our online community',
  tagline: 'The place where people meet, share and collaborate.',
};

export const fields: ILabels = {
  category: {
    placeholder: 'Start typing to find the perfect category...',
    title: 'Which category fits your news?',
  },
  contentReach: {
    placeholder: 'Define who gets this post as an email.',
    title: 'Email reach',
  },
  body: {
    placeholder: 'Write your article...',
    title: 'Body',
  },
  profileBadge: {
    title: 'Limit visibility',
    description:
      'Leave empty to be visible for everyone. Others who can get the badge see a preview: the image blurred and the summary.',
    placeholder: 'Select who can see this post',
  },
  summary: {
    title: 'Summary',
    description: 'What will show on the main page',
    placeholder: '180 characters max',
  },
  tags: {
    title: 'Select tags',
  },
  title: {
    title: 'Title',
  },
  heroImage: {
    title: 'Cover image',
    description: 'This image should be landscape with 2:1 aspect ratio. We advise 1240x620px',
  },
  pollError: {
    title: 'Poll',
  },
};

export const listing = {
  create: 'Add news',
  filterCategory: 'Filter by category',
  incompleteProfile: 'Complete your profile to add news',
  loadMore: 'Load More',
  locked: 'Just for members',
  loggedOut: 'Gotta log in please for the awesome power of news adding.',
  noNews: 'No news yet. Check back soon.',
  search: 'Search for news',
  sort: 'Sort by',
  totalComments: 'Total comments',
  usefulness: 'How useful it is',
};
