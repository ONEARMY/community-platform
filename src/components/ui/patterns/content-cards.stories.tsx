import type { Meta, StoryObj } from '@storybook/react-vite';
import { ThemeProvider } from '@theme-ui/core';
import type { Author } from 'oa-shared';
import { theme } from 'oa-themes';
import { ProjectCard } from 'src/pages/Library/Content/List/ProjectCard';
import { NewsListItem } from 'src/pages/News/NewsListItem';
import { QuestionListItem } from 'src/pages/Question/QuestionListItem';
import ResearchListItem from 'src/pages/Research/Content/ResearchListItem';
import { ProfileStoreProvider } from 'src/stores/Profile/profile.store';
import { SubscriptionStoreProvider } from 'src/stores/Subscription/subscription.store';
import { FactoryCategory } from 'src/test/factories/Category';
import { FactoryLibraryItem } from 'src/test/factories/Library';
import { FactoryNewsItem } from 'src/test/factories/News';
import { FactoryQuestionItem } from 'src/test/factories/Question';
import { FactoryResearchItem } from 'src/test/factories/ResearchItem';
import avatar from '../fixtures/avatar.svg';
import landscape from '../fixtures/gallery-landscape.svg';
import portrait from '../fixtures/gallery-portrait.svg';
import wide from '../fixtures/gallery-wide.svg';
import starActive from '../icons/star-active.svg';

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

const author = {
  username: 'plastic-workshop',
  displayName: 'Plastic Workshop',
  country: 'nl',
  badges: [{ id: 1, name: 'pro', displayName: 'PRO', imageUrl: starActive }],
  photo: { id: '1', publicUrl: avatar },
} as Author;

const shared = {
  author,
  category: FactoryCategory,
  deleted: false,
  createdAt: daysAgo(30),
  publishedAt: daysAgo(30),
  modifiedAt: daysAgo(3),
  usefulCount: 86,
  commentCount: 12,
};

const makeProject = (title: string, publicUrl: string) =>
  FactoryLibraryItem({
    ...shared,
    title,
    coverImage: { id: title, publicUrl },
    moderation: 'accepted',
    totalViews: 1240,
  });

const makeResearch = (title: string, description: string, publicUrl: string) =>
  FactoryResearchItem({
    ...shared,
    title,
    description,
    image: { id: title, publicUrl },
    updateCount: 4,
  });

const makeQuestion = (title: string, description: string, acceptedAnswerId?: number) =>
  FactoryQuestionItem({ ...shared, title, description, acceptedAnswerId });

const makeNews = (title: string, summary: string, publicUrl: string) =>
  FactoryNewsItem({ ...shared, title, summary, heroImage: { id: title, publicUrl } });

const projects = [
  makeProject('Interlocking brick', landscape),
  makeProject('Build a sheet press for large recycled plastic sheets', portrait),
  makeProject(
    'Shredding PET bottles with a small shredder: which blades last longest, and how to keep them from jamming',
    wide,
  ),
];

const researchItems = [
  makeResearch('Washing plastic at home', 'We compared cold water, hot water and soap.', landscape),
  makeResearch(
    'Measuring how much microplastic a small workshop releases into its waste water, and which low-cost filters catch the most of it',
    'We ran the same washing and shredding steps for six weeks and collected the waste water each day. Then we tested four filters that are easy to find or make: coffee paper, sand, a fine mesh and a mix of all three. Here is what each one caught, how fast it blocked, and what we would change next time.',
    portrait,
  ),
];

const questions = [
  makeQuestion('Can I melt PP and PE together?', 'I have a mixed batch and no way to sort it.', 1),
  makeQuestion(
    'My extruder stops pushing plastic after about twenty minutes, even when the temperature stays the same. What should I check first?',
    'It runs well at the start, then the flow slows down and stops. The heaters stay at the same temperature and the motor still turns. I have cleaned the screw and the nozzle twice, and I use clean HDPE flakes of about the same size. It starts again if I let the machine cool down for an hour.',
  ),
];

const newsItems = [
  makeNews('New map filters', 'You can now search the map by machine.', wide),
  makeNews(
    'Everything the community made this year: new machines, open research and the workspaces that opened around the world',
    'You shared more projects than ever. We picked a few that show how far the community has come, from the first sheet press in a school to a workspace that now recycles plastic for its whole street.',
    landscape,
  ),
];

const meta = {
  title: 'Patterns/ContentCards',
  component: ProjectCard,
  args: { item: projects[0] },
  decorators: [
    (Story) => (
      <ThemeProvider theme={theme}>
        <ProfileStoreProvider>
          <SubscriptionStoreProvider>
            <Story />
          </SubscriptionStoreProvider>
        </ProfileStoreProvider>
      </ThemeProvider>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The cards people see on the library, research, questions and news lists, with short and long titles. Use them to check that a change still works when a title wraps. Library cards in the same row line up at the bottom. Renders `ProjectCard`, `ResearchListItem`, `QuestionListItem` and `NewsListItem` from `src/pages`.',
      },
    },
  },
} satisfies Meta<typeof ProjectCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Library: Story = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.title} item={project} />
      ))}
    </div>
  ),
};

export const LibraryMobile: Story = {
  ...Library,
  globals: { viewport: { value: 'mobile' } },
};

export const Research: Story = {
  render: () => (
    <ul className="m-0 flex max-w-4xl list-none flex-col gap-4 p-0">
      {researchItems.map((item) => (
        <ResearchListItem key={item.title} item={item} />
      ))}
    </ul>
  ),
};

export const ResearchMobile: Story = {
  ...Research,
  globals: { viewport: { value: 'mobile' } },
};

export const Questions: Story = {
  render: () => (
    <ul className="m-0 flex max-w-4xl list-none flex-col p-0">
      {questions.map((question) => (
        <QuestionListItem key={question.title} question={question} />
      ))}
    </ul>
  ),
};

export const QuestionsMobile: Story = {
  ...Questions,
  globals: { viewport: { value: 'mobile' } },
};

export const News: Story = {
  render: () => (
    <ul className="m-0 flex max-w-2xl list-none flex-col gap-4 p-0">
      {newsItems.map((news) => (
        <NewsListItem key={news.title} news={news} />
      ))}
    </ul>
  ),
};

export const NewsMobile: Story = {
  ...News,
  globals: { viewport: { value: 'mobile' } },
};
