import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';

interface FormGuidelinesProps {
  title: string;
  steps: ReactNode[];
}

export const FormGuidelines = ({ title, steps }: FormGuidelinesProps) => {
  return (
    <Card variant="flat">
      <h2 className="pb-1 font-heading text-card-heading font-normal">{title}</h2>
      <ol className="flex list-inside list-decimal flex-col gap-2.5 text-sm text-muted-foreground">
        {steps.map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ol>
    </Card>
  );
};
