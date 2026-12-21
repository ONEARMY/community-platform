import type { JSONContent } from '@tiptap/core';
import type { NotificationDisplay, TenantSettings } from 'oa-shared';
import ppLogo from '../../src/assets/images/precious-plastic-logo-official.svg';
import ffLogo from '../../src/assets/images/themes/fixing-fashion/fixing-fashion-header.png';
import pkLogo from '../../src/assets/images/themes/project-kamp/project-kamp-header.png';
import { type TenantId, tenants } from '../tenants';

const logos: Record<TenantId, string> = { pp: ppLogo, pk: pkLogo, ff: ffLogo };

const absolute = (url: string) => new URL(url, window.location.href).href;

export const storybookUrl = () => absolute('.').replace(/\/$/, '');

export const userCode = 'storybook-user-code';

export const tenantSettings = (id: TenantId): TenantSettings =>
  ({
    siteName: tenants[id].name,
    siteNameShort: tenants[id].name,
    siteUrl: storybookUrl(),
    siteImage: absolute(logos[id]),
    messageSignOff: `The ${tenants[id].name} team`,
    emailFrom: 'hello@example.org',
    colorPrimary: tenants[id].primary,
    colorPrimaryHover: tenants[id].primaryHover,
    colorAccent: tenants[id].accent,
    colorAccentHover: tenants[id].accentHover,
  }) as TenantSettings;

export const heroImage = () => `${storybookUrl()}/assets/img/precious-plastic/donation-banner.jpg`;

export const tiptapContent: JSONContent = {
  type: 'doc',
  content: [
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Version 5 of the shredder is out. It is ' },
        { type: 'text', text: 'quieter', marks: [{ type: 'bold' }] },
        { type: 'text', text: ', cheaper to build and easier to clean.' },
      ],
    },
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'What changed' }],
    },
    {
      type: 'bulletList',
      content: [
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A new hopper' }] }],
        },
        {
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Fewer custom parts' }] }],
        },
      ],
    },
    {
      type: 'blockquote',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'We built three of these in a week.',
              marks: [{ type: 'italic' }],
            },
          ],
        },
      ],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Read the ' },
        {
          type: 'text',
          text: 'build guide',
          marks: [{ type: 'link', attrs: { href: 'https://example.org/build-guide' } }],
        },
        { type: 'text', text: ' to get started.' },
      ],
    },
  ],
};

const baseNotification = {
  id: 1,
  isRead: false,
  date: new Date('2026-03-14T10:00:00Z'),
  link: '/redirect?id=1&ct=comments',
  sidebar: {},
  tags: undefined,
};

export const commentNotification = {
  ...baseNotification,
  contentType: 'comments',
  body: 'Have you tried a finer mesh on the shredder? It stopped the jams for us.',
  title: 'left a comment on Shredder v5',
  triggeredBy: 'jasmine_makes',
  email: {
    body: 'Have you tried a finer mesh on the shredder? It stopped the jams for us.',
    content: null,
    buttonLabel: 'See the full discussion',
    displayDate: undefined,
    preview: 'jasmine_makes has left a new comment',
    subject: 'New comment on Shredder v5',
    heroImage: undefined,
  },
} as unknown as NotificationDisplay;

export const replyNotification = {
  ...commentNotification,
  title: 'left a reply',
  email: {
    ...commentNotification.email,
    preview: 'jasmine_makes has left a new reply',
    subject: 'You have a new comment reply!',
  },
} as unknown as NotificationDisplay;

export const researchUpdateNotification = {
  ...baseNotification,
  contentType: 'research_updates',
  link: '/redirect?id=1&ct=research_updates',
  body: 'Testing the new mould',
  title: 'published a new update on Brick press research',
  triggeredBy: 'kamp_builder',
  email: {
    body: 'Testing the new mould:\n\nWe pressed 40 bricks with the new mould. Most came out clean.',
    content: null,
    buttonLabel: 'Join the discussion',
    displayDate: undefined,
    preview: 'New research update on Brick press research',
    subject: 'New update on Brick press research',
    heroImage: undefined,
  },
} as unknown as NotificationDisplay;

export const newsNotification = (): NotificationDisplay =>
  ({
    ...baseNotification,
    contentType: 'news',
    link: '/redirect?id=1&ct=news',
    body: '',
    title: 'Version 5 is out',
    triggeredBy: 'Check the latest news update: ',
    email: {
      body: undefined,
      content: tiptapContent,
      buttonLabel: 'View on platform',
      displayDate: 'Sat Mar 14 2026',
      preview: 'News: A quieter, cheaper shredder',
      subject: 'Version 5 is out',
      heroImage: heroImage(),
    },
  }) as unknown as NotificationDisplay;

export const newsTags = [
  { id: 1, name: 'shredder' },
  { id: 2, name: 'machines' },
] as unknown as NotificationDisplay['tags'];
