import type { Meta, StoryObj } from '@storybook/react-vite';
import type { JSONContent } from '@tiptap/core';
import type { NotificationDisplay, TenantSettings } from 'oa-shared';
import { useState } from 'react';
import { RichTextContent } from 'src/pages/common/RichTextContent/RichTextContent';
import { addHeadingLinks, getHeadingId, getHeadingLinkLabel } from 'src/utils/headingLinks';
import { renderTiptapHtml } from 'src/utils/renderTiptapHtml';
import { NewsEmail } from '../../../.server/templates/news-email';
import { EmailPreview } from '../../../../.storybook/emails/EmailPreview';
import { newsNotification, userCode } from '../../../../.storybook/emails/fixtures';
import academyPages from '../../../../seed/academy.json';
import { ToggleGroup, ToggleGroupItem } from '../toggle-group';

const EXAMPLES_SLUG = 'build/shredderpro/examples';

const examples = academyPages.find(({ slug }) => slug === EXAMPLES_SLUG);
const title = examples?.title ?? '';
const content = examples?.content as JSONContent;
const html = renderTiptapHtml(content);
const linkedHtml = addHeadingLinks(html, title);

const places = [
  { value: 'academy', label: 'Academy' },
  { value: 'news', label: 'News' },
  { value: 'email', label: 'Email' },
] as const;

type Place = (typeof places)[number]['value'];

function AcademyExample() {
  return (
    <article className="max-w-126">
      <h1
        id={getHeadingId(title)}
        className="linked-heading mb-5 font-heading text-page-title wrap-break-word"
      >
        {title}
        <a
          href={`#${getHeadingId(title)}`}
          className="heading-link"
          aria-label={getHeadingLinkLabel(title)}
        />
      </h1>
      <RichTextContent html={linkedHtml} />
    </article>
  );
}

function NewsExample() {
  return (
    <article className="max-w-138 rounded-lg bg-card p-2 sm:p-4 desktop-nav:p-6">
      <h1 className="mb-5 font-heading text-page-title wrap-break-word">{title}</h1>
      <RichTextContent html={html} />
    </article>
  );
}

const newsEmail = (settings: TenantSettings) => {
  const notification = newsNotification();

  return (
    <NewsEmail
      notification={
        { ...notification, title, email: { ...notification.email, content } } as NotificationDisplay
      }
      settings={settings}
      userCode={userCode}
    />
  );
};

type RichTextProps = { place: Place; theme?: unknown };

function RichText({ place: firstPlace, theme }: RichTextProps) {
  const [place, setPlace] = useState<Place>(firstPlace);

  return (
    <div className="flex min-h-screen flex-col gap-6 bg-muted px-4 py-6 desktop-nav:px-10">
      <ToggleGroup<Place>
        aria-label="Where the content is shown"
        value={[place]}
        onValueChange={([next]) => next && setPlace(next)}
        size="lg"
      >
        {places.map(({ value, label }) => (
          <ToggleGroupItem key={value} value={value}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {place === 'academy' && <AcademyExample />}
      {place === 'news' && <NewsExample />}
      {place === 'email' && <EmailPreview email={newsEmail} theme={theme} />}
    </div>
  );
}

const meta = {
  title: 'Patterns/RichText',
  component: RichText,
  args: { place: 'academy' },
  argTypes: {
    place: { control: false },
    theme: { table: { disable: true } },
  },
  render: ({ place }, { globals }) => (
    <RichText key={place} place={place} theme={globals.theme} />
  ),
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Everything the editor can add to a page: headings, text styles, links, lists, quotes, tips, warnings, code, dividers, tables, images and videos. Use the buttons to compare the Academy, news and emails. Check all three when you change a style. The Academy and news use the real `RichTextContent` from `src/pages/common`, and the email uses the real `NewsEmail`, which has its own styles in `renderTiptapEmail`. Emails leave out the tip and warning icons, because many email apps cannot show them. The content is the Content examples page in `seed/academy.json`. Use a tip for something helpful and a warning for something that keeps people safe. Built from ToggleGroup.',
      },
    },
  },
} satisfies Meta<typeof RichText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Academy: Story = {};

export const News: Story = {
  args: { place: 'news' },
};

export const Email: Story = {
  args: { place: 'email' },
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
};
