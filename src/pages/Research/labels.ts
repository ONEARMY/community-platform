import { RESEARCH_MAX_LENGTH, RESEARCH_TITLE_MAX_LENGTH } from './constants';

export const buttons = {
  publish: 'Publish',
};

export const researchForm = {
  categories: {
    placeholder: 'Select category',
    title: 'Which category fits your research?',
  },
  collaborators: {
    placeholder: 'Start typing to find collaborators',
    title: 'Who is collaborating with you on this research?',
  },
  description: {
    placeholder: `Introduce your research question. Say what you want to do, your goal and the challenges you see (max ${RESEARCH_MAX_LENGTH} characters)`,
    title: 'What are you trying to find out?',
  },
  status: {
    placeholder: 'Select status',
    title: 'What is the status of your research?',
  },
  tags: {
    title: 'Select tags',
  },
  title: {
    placeholder: `Can we make a chair from... (max ${RESEARCH_TITLE_MAX_LENGTH} characters)`,
    title: 'Research title',
  },
  coverImage: {
    title: 'Cover image',
  },
};

export const updateForm = {
  description: {
    placeholder: `Explain what is happening in your research (max ${RESEARCH_MAX_LENGTH} characters)`,
    title: 'Description of this update',
  },
  title: {
    placeholder: `Title of this update (max ${RESEARCH_TITLE_MAX_LENGTH} characters)`,
    title: 'Title of this update',
  },
  images: {
    title: 'Upload image(s) for this update',
  },
  videoUrl: {
    title: 'Or embed a YouTube video',
    placeholder: 'https://youtube.com/watch?v=',
  },
};

export const researchPageLabels = {
  incompleteProfile: 'Complete your profile to add your research',
  followUpdates: 'Follow to get notified about new updates',
  unfollowUpdates: 'Unfollow to stop getting notified about new updates',
};
