import type { Meta, StoryObj } from '@storybook/react-vite';
import { CharacterCount } from '@/components/ui/character-count';

const meta: Meta<typeof CharacterCount> = {
  title: 'Forms/CharacterCount',
  component: CharacterCount,
  parameters: {
    docs: {
      description: {
        component:
          'How much of a text limit has been used. Put it under an Input or Textarea that has a `maxLength`. It turns red at the limit, and below `min` when one is set.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof CharacterCount>;

export const Default: Story = { args: { current: 0, max: 100 } };

export const PartiallyFilled: Story = { args: { current: 50, max: 100 } };

export const BelowMinimum: Story = { args: { current: 3, min: 5, max: 100 } };

export const AtLimit: Story = { args: { current: 100, max: 100 } };

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 200 }}>
      <CharacterCount current={0} max={100} />
      <CharacterCount current={3} min={5} max={100} />
      <CharacterCount current={50} max={100} />
      <CharacterCount current={100} max={100} />
    </div>
  ),
};
