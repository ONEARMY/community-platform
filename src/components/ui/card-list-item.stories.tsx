import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MapPin } from 'oa-shared';
import { CardListItem } from './card-list-item';

const pin = {
  id: 1,
  lat: 0,
  lng: 0,
  country: 'United Kingdom',
  moderation: 'accepted',
  profile: {
    id: 1,
    username: 'a-space',
    displayName: 'A Space',
    photo: { publicUrl: faker.image.avatar() },
    about: faker.lorem.sentences(2),
    isContactable: true,
    type: {
      id: 3,
      name: 'space',
      displayName: 'Space',
      mapPinName: 'Space',
      imageUrl: faker.image.avatar(),
      smallImageUrl: faker.image.avatar(),
      isSpace: true,
    },
    tags: [{ id: 1, name: 'Sheetpress' }],
  },
} as MapPin;

const meta: Meta<typeof CardListItem> = {
  title: 'Platform/CardListItem',
  component: CardListItem,
  args: {
    item: pin,
    isSelectedPin: false,
    onPinClick: () => undefined,
    viewport: 'desktop',
  },
  decorators: [
    (Story) => (
      <div className="w-100">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof CardListItem>;

export const Default: Story = {};

export const Selected: Story = {
  args: { isSelectedPin: true },
};
