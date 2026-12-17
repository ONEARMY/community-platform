import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../../badge';
import { Button } from '../../button';

const meta: Meta = {
  title: 'Foundations/Colour',
  tags: ['!autodocs'],
};
export default meta;

type Story = StoryObj;

export const TenantColoursInUse: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Badge>Default badge</Badge>
      </div>
      <div className="rounded-md bg-primary-soft p-4 text-sm">
        A primary-soft panel, mixed from the tenant primary colour
      </div>
    </div>
  ),
};
