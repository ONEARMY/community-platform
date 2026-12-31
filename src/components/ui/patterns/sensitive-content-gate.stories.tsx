import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button';
import { Card, CardContent, CardFooter } from '../card';

type SensitiveContentGateProps = {
  warning: string;
  buttonText: string;
  isInitiallyShown: boolean;
};

function SensitiveContentGate({
  warning,
  buttonText,
  isInitiallyShown,
}: SensitiveContentGateProps) {
  const [isShown, setIsShown] = useState(isInitiallyShown);

  if (isShown) {
    return <div className="h-40 w-full rounded-card bg-muted" />;
  }

  return (
    <Card className="max-w-160">
      <CardContent>
        <p>{warning}</p>
      </CardContent>
      <CardFooter>
        <Button size="lg" onClick={() => setIsShown(true)}>
          {buttonText}
        </Button>
      </CardFooter>
    </Card>
  );
}

const meta = {
  title: 'Patterns/SensitiveContentGate',
  component: SensitiveContentGate,
  args: {
    warning:
      'These are private messages between members. Only open this to deal with a report of abuse or spam.',
    buttonText: 'Show messages',
    isInitiallyShown: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Hides private content until someone chooses to see it. Say what the content is and when it is fine to open it. The button names what it shows. It hides again when the page is opened again. Mirrors `MessagesPage` in `src/pages/Admin/Messages` (`/admin/messages`). The grey block stands in for the content.',
      },
    },
  },
} satisfies Meta<typeof SensitiveContentGate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Shown: Story = {
  args: { isInitiallyShown: true },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
