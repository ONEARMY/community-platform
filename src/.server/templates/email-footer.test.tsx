import type { NotificationDisplay, TenantSettings } from 'oa-shared';
import { createElement } from 'react';
import { render } from 'react-email';
import { describe, expect, it } from 'vitest';
import { InstantNotificationEmail } from './instant-notification-email';
import { NewsEmail } from './news-email';
import { notificationEmailDetails } from './notification-email-context';
import { WelcomeEmail } from './welcome-email';

const settings = {
  siteName: 'Precious Plastic',
  siteUrl: 'https://community.example.org',
  siteImage: 'https://community.example.org/logo.png',
  messageSignOff: 'One Army',
  emailFrom: 'platform@example.org',
} as unknown as TenantSettings;

const content = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Version 5 is out.' }] }],
};

const notification = {
  title: 'Version 5 is out',
  link: '/news/version-5',
  email: {
    body: undefined,
    content,
    buttonLabel: 'Read the news',
    displayDate: undefined,
    preview: 'Version 5 is out',
    subject: 'Version 5 is out',
    heroImage: 'https://community.example.org/hero.png',
  },
} as unknown as NotificationDisplay;

const newsEmail = (userCode: string, extra: Record<string, unknown> = {}) =>
  render(createElement(NewsEmail, { notification, settings, userCode, ...extra }));

const hrefOf = (out: string, reach: string) => {
  const match = out.match(new RegExp(`href="([^"]*)"[^>]*data-reach="${reach}"`));
  return new URL((match?.[1] ?? '').replaceAll('&amp;', '&'));
};

const currentOption = (out: string) =>
  out.includes('✓ Big updates') ? 'important' : out.includes('✓ All updates') ? 'all' : null;

describe('email footer', () => {
  it('shows a news email the switch, no news updates, and the link to all preferences', async () => {
    const out = await newsEmail('abc123', { newsId: 42, contentReach: 'important' });

    expect(out).toContain('How many updates do you want?');
    expect(out).toContain('Only the highlights');
    expect(out).toContain('Also the small updates');
    expect(out).toContain('No news updates');
    expect(out).toContain('Keep your other emails');
    expect(out).toContain('Unsubscribe or update your email preferences.');
    expect(out).not.toContain('This is a service email.');
  });

  it.each([
    ['important', 'important'],
    ['all', 'all'],
    [null, 'important'],
  ])('ticks the reader on %s as %s', async (contentReach, ticked) => {
    const out = await newsEmail('abc123', { newsId: 42, contentReach });

    expect(currentOption(out)).toBe(ticked);
  });

  it.each(['all', 'important', 'none'])(
    'shows all, important, then none to a reader on %s',
    async (contentReach) => {
      const out = await newsEmail('abc123', { newsId: 42, contentReach });
      const order = [...out.matchAll(/data-reach="(\w+)"/g)].map((match) => match[1]);

      expect(order).toEqual(['all', 'important', 'none']);
    },
  );

  it('links the other options to the email preferences page with the reach and the news', async () => {
    const out = await newsEmail('abc123', { newsId: 42, contentReach: 'important' });

    for (const reach of ['all', 'none']) {
      const url = hrefOf(out, reach);
      expect(url.origin + url.pathname).toBe('https://community.example.org/email-preferences');
      expect(url.searchParams.get('code')).toBe('abc123');
      expect(url.searchParams.get('reach')).toBe(reach);
      expect(url.searchParams.get('source_type')).toBe('news');
      expect(url.searchParams.get('source_id')).toBe('42');
    }
  });

  it("doesn't link the reader's current option", async () => {
    const out = await newsEmail('abc123', { newsId: 42, contentReach: 'important' });

    expect(out).not.toContain('reach=important');
    expect(out).toMatch(/<span[^>]*data-reach="important"/);
  });

  it('links to all preferences with the news, without a reach', async () => {
    const out = await newsEmail('abc123', { newsId: 42 });
    const match = out.match(/href="([^"]*)"[^>]*>Unsubscribe or update your email preferences\./);
    const url = new URL((match?.[1] ?? '').replaceAll('&amp;', '&'));

    expect(url.pathname).toBe('/email-preferences');
    expect(url.searchParams.get('code')).toBe('abc123');
    expect(url.searchParams.get('source_id')).toBe('42');
    expect(url.searchParams.has('reach')).toBe(false);
  });

  it('shows the news preview on Big updates, without a news id', async () => {
    const out = await newsEmail('abc123', { isPreview: true });

    expect(currentOption(out)).toBe('important');
    expect(hrefOf(out, 'all').searchParams.has('source_id')).toBe(false);
  });

  it('links a news email without a code to notification settings', async () => {
    const out = await newsEmail('');

    expect(out).toContain('https://community.example.org/settings/notifications');
    expect(out).not.toContain('/email-preferences');
    expect(out).not.toContain('How many updates do you want?');
  });

  it('keeps the old link in other notification emails', async () => {
    const out = await render(
      createElement(InstantNotificationEmail, {
        details: notificationEmailDetails(
          {
            action: 'comment',
            kind: 'library',
            title: 'New shredder',
            body: 'A comment',
            actor: { id: 1, name: 'Commenter' },
            author: { id: 2, name: 'Author' },
            link: '/redirect?id=10&ct=comments',
            subscription: { type: 'projects', id: 12 },
          },
          2,
        ),
        settings,
        userCode: 'abc123',
        subscriptionCode: 'scoped-code',
      }),
    );

    expect(out).toContain('Unsubscribe or update your email preferences.');
    expect(out).toContain('https://community.example.org/email-preferences?code=abc123');
    expect(out).not.toContain('How many updates do you want?');
  });

  it('marks a service email as one', async () => {
    const out = await render(
      createElement(WelcomeEmail, { content, preview: 'Welcome', settings }),
    );

    expect(out).toContain('This is a service email.');
    expect(out).not.toContain('Unsubscribe or update your email preferences.');
  });
});
