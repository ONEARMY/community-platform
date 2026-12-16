import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MapPin, ProfileType } from 'oa-shared';
import { CardProfile } from './card-profile';

const memberType = {
  id: 1,
  name: 'member',
  displayName: 'Member',
  mapPinName: 'Member',
  imageUrl: faker.image.avatar(),
  smallImageUrl: faker.image.avatar(),
  isSpace: false,
} as ProfileType;

const spaceType = { ...memberType, id: 2, name: 'space', displayName: 'Space', isSpace: true };

const member = {
  id: 1,
  lat: 0,
  lng: 0,
  country: 'Brazil',
  moderation: 'accepted',
  profile: {
    id: 1,
    username: 'member_no1',
    displayName: 'Member No1',
    photo: { publicUrl: faker.image.avatar() },
    about: faker.lorem.sentences(3),
    isContactable: true,
    type: memberType,
    tags: [{ id: 1, name: 'Electronics' }],
  },
} as MapPin;

const space = {
  ...member,
  profile: {
    ...member.profile,
    type: spaceType,
    coverImages: [{ publicUrl: faker.image.urlPicsumPhotos() }],
  },
} as MapPin;

const meta: Meta<typeof CardProfile> = {
  title: 'Platform/CardProfile',
  component: CardProfile,
  decorators: [
    (Story) => (
      <div className="w-65">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof CardProfile>;

export const Member: Story = {
  args: { item: member },
};

export const MemberList: Story = {
  args: { item: member, variant: 'list' },
};

export const Space: Story = {
  args: { item: space },
};

export const SpaceList: Story = {
  args: { item: space, variant: 'list' },
};
