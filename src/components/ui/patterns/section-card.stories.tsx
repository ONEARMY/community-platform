import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Button } from '../button';
import { Card, CardContent, CardDescription, CardHeader } from '../card';
import { Separator } from '../separator';
import { CheckboxGroup } from './checkbox-group.stories';

type SectionCardProps = {
  title: string;
  description: string;
  actions?: ReactNode;
  secondaryAction?: ReactNode;
  children: ReactNode;
};

export function SectionCard({
  title,
  description,
  actions,
  secondaryAction,
  children,
}: SectionCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold">{title}</h2>
            <CardDescription>{description}</CardDescription>
          </div>
          {(actions || secondaryAction) && (
            <div className="flex flex-col items-end gap-2">
              {actions && <div className="flex flex-wrap justify-end gap-2">{actions}</div>}
              {secondaryAction}
            </div>
          )}
        </div>
      </CardHeader>
      <Separator />
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const selectButtons = (
  <>
    <Button variant="outline" size="sm">
      Select all
    </Button>
    <Button variant="outline" size="sm">
      Select none
    </Button>
  </>
);

const filters = (
  <div className="flex flex-col gap-6">
    <CheckboxGroup
      legend="Profile type"
      options={['Member', 'Workspace', 'Machine Builder', 'Community Point']}
    />
    <CheckboxGroup legend="Badge held" options={['PRO', 'No badge']} />
  </div>
);

const meta = {
  title: 'Patterns/SectionCard',
  component: SectionCard,
  excludeStories: ['SectionCard'],
  args: {
    title: '1. Who to include',
    description: '18 people match',
    actions: selectButtons,
    children: filters,
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-3xl">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'One step of a page that has several, in a card. The heading and a short summary sit top left, with buttons that act on the whole section top right. A line separates the header from the body. A less used action can sit under the other buttons. Mirrors the three numbered steps on Audience › Export (`/admin/users/export`).',
      },
    },
  },
} satisfies Meta<typeof SectionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSecondaryAction: Story = {
  args: {
    title: '2. What to include',
    description: '29 fields chosen',
    actions: (
      <>
        <Button variant="outline" size="sm">
          Standard export
        </Button>
        {selectButtons}
      </>
    ),
    secondaryAction: (
      <Button variant="outline" size="sm" disabled>
        Save as standard export
      </Button>
    ),
  },
};

export const NoActions: Story = {
  args: {
    title: '3. Download',
    description: 'A CSV file with 18 people and 29 fields.',
    actions: undefined,
    children: <Button>Download CSV</Button>,
  },
};

export const Mobile: Story = {
  args: WithSecondaryAction.args,
  globals: { viewport: { value: 'mobile' } },
};
