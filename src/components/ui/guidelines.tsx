import type { ReactElement } from 'react';
import { Card } from './card';

export interface GuidelinesProps {
  title: string;
  steps: ReactElement[];
}

export function Guidelines({ title, steps }: GuidelinesProps) {
  return (
    <Card variant="flat" data-slot="guidelines">
      <h2 className="pb-1 font-heading text-card-heading font-normal">{title}</h2>

      {steps.map((step, index) => (
        <p key={index} className="text-sm text-muted-foreground">
          {`${index + 1}. `} {step}
        </p>
      ))}
    </Card>
  );
}
