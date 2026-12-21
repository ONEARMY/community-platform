import { FormGuidelines } from 'src/common/Form/FormGuidelines';
import { postingGuidelinesLabels } from 'src/pages/common/labels';

export const ResearchPostingGuidelines = () => {
  return (
    <FormGuidelines
      title={postingGuidelinesLabels.title}
      steps={[
        'Choose a topic you want to research',
        <>
          Read{' '}
          <a
            target="_blank"
            rel="noopener noreferrer"
            className="text-info hover:underline"
            href="/academy/guides/research"
          >
            our guidelines
          </a>
        </>,
        'Write your introduction',
        "Come back when you've made progress",
        'Keep doing this',
        'Be proud',
      ]}
    />
  );
};
