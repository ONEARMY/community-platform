import {
  LIBRARY_DESCRIPTION_MAX_LENGTH,
  LIBRARY_TITLE_MAX_LENGTH,
  LIBRARY_TITLE_MIN_LENGTH,
  STEP_DESCRIPTION_MAX_LENGTH,
  STEP_DESCRIPTION_MIN_LENGTH,
} from './constants';

export const buttons = {
  draft: {
    create: 'Save draft',
  },
  files: 'Re-upload files (this will delete the existing ones)',
  publish: 'Publish',
  steps: {
    deleteButton: {
      title: 'Delete',
      cancel: 'Cancel',
      warning: "Delete this step? This can't be undone.",
    },
    add: 'Add step',
  },
  view: 'View Project',
};

export const intro = {
  category: {
    placeholder: 'Select one category',
    title: 'Which category fits your project?',
  },
  coverImage: {
    description: 'This image should be landscape. We advise 1280x960px',
    title: 'Cover image',
  },
  description: {
    description: `A short introduction to your project (max ${LIBRARY_DESCRIPTION_MAX_LENGTH} characters)`,
    title: 'Short description',
  },
  difficultyLevel: {
    placeholder: 'How hard is it?',
    title: 'Difficulty level',
  },
  fileLink: {
    title: 'Or add a download link',
    description: 'Link to Google Drive, Dropbox, GrabCAD or similar',
  },
  files: {
    title: 'Or upload your files here',
    description: 'Maximum file size 50MB',
    error: 'Please provide either a file link or upload a file, not both.',
  },
  heading: {
    title: 'Intro',
  },
  tags: {
    title: 'Select tags',
  },
  time: {
    placeholder: 'How much time?',
    title: 'How long does it take?',
  },
  title: {
    placeholder: `Make a chair from... (${LIBRARY_TITLE_MIN_LENGTH} - ${LIBRARY_TITLE_MAX_LENGTH} characters)`,
    title: 'Title of your project',
  },
};

export const steps = {
  heading: {
    description:
      "Each step needs an intro, a description and photos or video. You'll need to have <strong>at least three steps</strong>.",
    title: 'Step',
  },
  title: {
    title: 'Title of this step',
    placeholder: `Give this step a title (max ${LIBRARY_TITLE_MAX_LENGTH} characters)`,
  },
  description: {
    title: 'Step description',
    placeholder: `Explain what you're doing. If it gets long, split it into more steps (${STEP_DESCRIPTION_MIN_LENGTH}-${STEP_DESCRIPTION_MAX_LENGTH} characters)`,
  },
  images: {
    title: 'Upload image(s) or a video',
  },
  videoUrl: {
    title: 'YouTube video',
    placeholder: 'https://youtube.com/watch?v=',
  },
};

export const listing = {
  incompleteProfile: 'Complete your profile to add your project',
};

export const remakeLabels = {
  deleteError: "We couldn't delete the remake. Try again.",
  deleteConfirm: "Delete this remake? This can't be undone.",
};
