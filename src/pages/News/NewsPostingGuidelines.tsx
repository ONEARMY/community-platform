import { postingGuidelinesLabels } from 'src/pages/common/labels';
import { Guidelines } from '@/components/ui/guidelines';

export const NewsPostingGuidelines = () => {
  const steps = [
    <>Write your news in English</>,
    <>Add images and links</>,
    <>Give enough detail for people to help</>,
    <>Pick a category and who can see it, so the right people hear about it</>,
    <>Come back to reply to comments</>,
  ];

  return <Guidelines title={postingGuidelinesLabels.title} steps={steps} />;
};
