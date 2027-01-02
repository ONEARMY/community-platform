import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Author } from 'oa-shared';
import { ArticleCallToAction } from './article-call-to-action';
import { Button } from './button';
import { UsefulButton } from './useful-button';
import avatar from './fixtures/avatar.svg';
import starActive from './icons/star-active.svg';
import thunderbolt from './icons/thunderbolt.svg';

const makeFakeUser = (): Author => ({
  id: faker.number.int(),
  country: faker.location.countryCode(),
  displayName: faker.person.firstName(),
  badges: [
    { id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive },
    {
      id: 2,
      name: 'supporter',
      displayName: 'Supporter',
      actionUrl: faker.internet.url(),
      imageUrl: thunderbolt,
    },
  ],
  photo: { id: faker.string.uuid(), publicUrl: avatar },
  username: faker.internet.username(),
});

const meta: Meta<typeof ArticleCallToAction> = {
  title: 'Platform/ArticleCallToAction',
  component: ArticleCallToAction,
};
export default meta;

type Story = StoryObj<typeof ArticleCallToAction>;

export const CommentAndUseful: Story = {
  render: () => (
      <ArticleCallToAction author={makeFakeUser()}>
        <Button size="lg">Leave a comment</Button>
        <UsefulButton
          isLoggedIn={false}
          hasUserVotedUseful={false}
          onUsefulClick={() => Promise.resolve()}
        />
      </ArticleCallToAction>
  ),
};

export const Useful: Story = {
  render: () => (
      <ArticleCallToAction author={makeFakeUser()}>
        <UsefulButton
          isLoggedIn={false}
          hasUserVotedUseful={false}
          onUsefulClick={() => Promise.resolve()}
        />
      </ArticleCallToAction>
  ),
};

export const SingleContributor: Story = {
  render: () => (
      <ArticleCallToAction author={makeFakeUser()} contributors={[makeFakeUser()]}>
        <Button size="lg">Action</Button>
      </ArticleCallToAction>
  ),
};

export const MultipleContributors: Story = {
  render: () => (
      <ArticleCallToAction
        author={makeFakeUser()}
        contributors={faker.helpers.uniqueArray(makeFakeUser, 5)}
      >
        <Button size="lg">Action</Button>
      </ArticleCallToAction>
  ),
};
