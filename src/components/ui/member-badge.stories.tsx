import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProfileType } from 'oa-shared';
import largeImage from './fixtures/member-badge-large.svg';
import smallImage from './fixtures/member-badge-small.svg';
import { MemberBadge } from './member-badge';

const sizes = ['sm', 'default', 'md', 'lg', 'xl'] as const;

const workspace = new ProfileType({
  id: 1,
  name: 'workspace',
  displayName: 'Workspace',
  imageUrl: largeImage,
  smallImageUrl: smallImage,
  isSpace: true,
});

const withoutImages = new ProfileType({
  id: 2,
  name: 'member',
  displayName: 'Member',
  imageUrl: '',
  smallImageUrl: '',
  isSpace: false,
});

const brokenImages = new ProfileType({
  id: 3,
  name: 'machine-builder',
  displayName: 'Machine builder',
  imageUrl: '/does-not-exist.png',
  smallImageUrl: '/does-not-exist.png',
  isSpace: true,
});

const meta: Meta<typeof MemberBadge> = {
  title: 'Platform/MemberBadge',
  component: MemberBadge,
  parameters: {
    docs: {
      description: {
        component:
          'Use MemberBadge to show which profile type someone has, such as member or workspace. The sm and default sizes use the small image, larger sizes use the full image. A star shows when there is no image or it fails to load. Nothing renders without a profile type. To show a photo of someone, use Avatar.',
      },
    },
  },
  args: {
    profileType: workspace,
  },
};
export default meta;

type Story = StoryObj<typeof MemberBadge>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <MemberBadge key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

export const SmallAndLargeImage: Story = {
  render: (args) => (
    <div className="flex items-end gap-4">
      <MemberBadge {...args} size="default" />
      <MemberBadge {...args} size="md" />
    </div>
  ),
};

export const StarFallback: Story = {
  render: () => (
    <div className="flex items-end gap-4">
      <MemberBadge profileType={withoutImages} size="md" />
      <MemberBadge profileType={brokenImages} size="md" />
    </div>
  ),
};

export const OverlappingWithRing: Story = {
  render: () => (
    <div className="flex -space-x-2.5 rounded-md bg-muted p-4">
      {[workspace, withoutImages, brokenImages].map((profileType) => (
        <MemberBadge key={profileType.name} profileType={profileType} size="md" ring />
      ))}
    </div>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-4 rounded-md bg-muted p-4">
      {[workspace, withoutImages].map((profileType) => (
        <div key={profileType.name} className="flex items-end gap-4">
          {sizes.map((size) =>
            [false, true].map((ring) => (
              <MemberBadge
                key={`${size}-${ring}`}
                profileType={profileType}
                size={size}
                ring={ring}
              />
            )),
          )}
        </div>
      ))}
    </div>
  ),
};

export const NoProfileType: Story = {
  args: {
    profileType: undefined,
  },
};
