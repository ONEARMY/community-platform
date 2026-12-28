import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { FeedbackForm, type FeedbackFormProps } from './FeedbackForm';
import { feedbackLabels } from './labels';

export function FeedbackPage(props: FeedbackFormProps) {
  const isSent = props.result?.isSent;

  return (
    <div className="mx-auto mt-10 mb-4 w-full max-w-160 px-2 md:mt-20">
      <Card variant="outline">
        <CardHeader>
          <h1 className="text-2xl font-semibold">
            {isSent ? feedbackLabels.sentTitle : feedbackLabels.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isSent ? feedbackLabels.sentDescription : feedbackLabels.description}
          </p>
        </CardHeader>
        {!isSent && (
          <CardContent>
            <FeedbackForm {...props} />
          </CardContent>
        )}
      </Card>
    </div>
  );
}
