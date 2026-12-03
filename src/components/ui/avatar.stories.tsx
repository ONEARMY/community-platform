import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';
import avatar from './fixtures/avatar.svg';

const meta: Meta<typeof Avatar> = {
  title: 'Primitives/Avatar',
  component: Avatar,
};
export default meta;

type Story = StoryObj<typeof Avatar>;

export const Default: Story = {
  render: () => (
    <Avatar>
      <AvatarImage src={avatar} alt="Ada Lovelace" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
};

export const Fallback: Story = {
  render: () => (
    <Avatar>
      <AvatarImage src="/does-not-exist.png" alt="Ada Lovelace" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {['size-6', 'size-8', 'size-12', 'size-16'].map((size) => (
        <Avatar key={size} className={size}>
          <AvatarImage src={avatar} alt="Ada Lovelace" />
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
};

export const Bordered: Story = {
  render: () => (
    <Avatar bordered className="size-16">
      <AvatarImage src="https://i.pravatar.cc/80?img=12" alt="Ada Lovelace" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
};

export const Square: Story = {
  render: () => (
    <Avatar shape="rounded" className="size-16">
      <AvatarImage src={avatar} alt="News hero" />
      <AvatarFallback>NW</AvatarFallback>
    </Avatar>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex items-center gap-3 bg-muted p-3">
      {(['circle', 'rounded'] as const).map((shape) =>
        [false, true].map((ring) => (
          <Avatar key={`${shape}-${ring}`} shape={shape} ring={ring} className="size-12">
            <AvatarImage src={avatar} alt="Ada Lovelace" />
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
        )),
      )}
    </div>
  ),
};
