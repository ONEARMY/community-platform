import type { Meta, StoryObj } from '@storybook/react-vite';
import { VerticalList } from './vertical-list.client';

const meta: Meta<typeof VerticalList> = {
  title: 'Platform/VerticalList',
  component: VerticalList,
};
export default meta;

type Story = StoryObj<typeof VerticalList>;

export const Default: Story = {
  render: () => (
    <div className="w-100">
      <VerticalList>
        {['hello', 'world!', '...', 'Yeah,', 'you!'].map((item) => (
          <div key={item} className="size-40 border-2 border-outline">
            {item}
          </div>
        ))}
      </VerticalList>
    </div>
  ),
};
