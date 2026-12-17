import { useContext } from 'react';
import { postingGuidelinesLabels } from 'src/pages/common/labels';
import { TenantContext } from 'src/pages/common/TenantContext';
import { Guidelines } from '@/components/ui/guidelines';

export const QuestionPostingGuidelines = () => {
  const tenantContext = useContext(TenantContext);
  const guidelinesUrl = tenantContext?.questionsGuidelines;

  const steps = [
    ...(guidelinesUrl
      ? [
          <>
            Read our{' '}
            <a
              target="_blank"
              rel="noopener noreferrer"
              className="text-info hover:underline"
              href={guidelinesUrl}
            >
              question guidelines
            </a>
          </>,
        ]
      : []),
    <>Write your question in English</>,
    <>
      Check it hasn't been asked already:{' '}
      <a
        target="_blank"
        rel="noopener noreferrer"
        className="text-info hover:underline"
        href="/questions"
      >
        search
      </a>
    </>,
    <>Give enough detail for people to help</>,
    <>Add a category so others can find it</>,
    <>Come back to reply to answers</>,
    <>Get your best answer</>,
  ];

  return <Guidelines title={postingGuidelinesLabels.title} steps={steps} />;
};
