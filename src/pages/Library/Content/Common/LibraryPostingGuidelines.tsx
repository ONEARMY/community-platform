import { FormGuidelines } from 'src/common/Form/FormGuidelines';
import { postingGuidelinesLabels } from 'src/pages/common/labels';

export const LibraryPostingGuidelines = () => {
  return (
    <FormGuidelines
      title={postingGuidelinesLabels.title}
      steps={[
        'Choose what you want to share',
        <>
          Read{' '}
          <a
            target="_blank"
            rel="noopener noreferrer"
            className="text-info hover:underline"
            href="/academy/create/library"
          >
            our guidelines
          </a>
        </>,
        'Prepare your text and images',
        'Create your project',
        'Select "Publish"',
        "We'll either send you feedback, or",
        "approve it if everything's fine",
        'Be proud',
      ]}
    />
  );
};
