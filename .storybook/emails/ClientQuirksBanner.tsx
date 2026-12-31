import type { Decorator } from '@storybook/react-vite';
import { Alert, AlertDescription, AlertTitle } from '../../src/components/ui/alert';

const title = 'Browser preview only.';

const body =
  "Mail apps don't render emails the way browsers do. Outlook on Windows ignores rounded corners and some spacing, Gmail cuts off emails over 102KB, and dark mode can change colours. Send yourself a test before you ship a change.";

export const clientQuirksMarkdown = `> **${title}** ${body}`;

export function ClientQuirksBanner() {
  return (
    <Alert variant="warning" className="text-left">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription size="sm">{body}</AlertDescription>
    </Alert>
  );
}

export const withClientQuirksBanner: Decorator = (Story) => (
  <div className="flex flex-col gap-4">
    <ClientQuirksBanner />
    <Story />
  </div>
);
