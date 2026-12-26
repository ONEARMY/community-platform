import { FormGuidelines } from 'src/common/Form/FormGuidelines';
import { postingGuidelinesLabels } from 'src/pages/common/labels';

export const NewsPostingGuidelines = () => {
  const steps = [
    'Write your news in English',
    'Add images and links',
    'Give enough detail for people to help',
    'Choose who can read it and how big it is',
    'Come back to reply to comments',
  ];

  return <FormGuidelines title={postingGuidelinesLabels.title} steps={steps} />;
};
