import { EmailPreferences } from 'src/pages/SignUp/EmailPreferences';
import { Card } from 'theme-ui';
import { useSupporterContext } from './SupporterContext';
import { ThankYouLayout } from './ThankYouLayout';

export const ThankYouEmailPreferences = ({ onDone }: { onDone: () => void }) => {
  const { previewMode } = useSupporterContext();

  return (
    <ThankYouLayout>
      <Card
        data-cy="supporter-email-preferences"
        sx={{
          bg: 'white',
          border: '2px solid',
          borderColor: 'black',
          borderRadius: 3,
          px: '20px',
          py: '20px',
          textAlign: 'left',
        }}
      >
        <EmailPreferences preview={previewMode} onDone={onDone} />
      </Card>
    </ThankYouLayout>
  );
};
