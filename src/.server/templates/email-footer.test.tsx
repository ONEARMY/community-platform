import type { NotificationDisplay, TenantSettings } from 'oa-shared';
import { createElement } from 'react';
import { render } from 'react-email';
import { describe, expect, it } from 'vitest';
import { NewsEmail } from './news-email';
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

const newsEmail = (userCode: string) =>
  render(createElement(NewsEmail, { notification, settings, userCode }));

describe('email footer', () => {
  it('links a news email to the email preferences page with the code', async () => {
    const out = await newsEmail('abc123');

    expect(out).toContain('Unsubscribe or update your email preferences.');
    expect(out).toContain('https://community.example.org/email-preferences?code=abc123');
    expect(out).not.toContain('This is a service email.');
  });

  it('links a news email without a code to notification settings', async () => {
    const out = await newsEmail('');

    expect(out).toContain('https://community.example.org/settings/notifications');
    expect(out).not.toContain('/email-preferences');
  });

  it('marks a service email as one', async () => {
    const out = await render(
      createElement(WelcomeEmail, { content, preview: 'Welcome', settings }),
    );

    expect(out).toContain('This is a service email.');
    expect(out).not.toContain('Unsubscribe or update your email preferences.');
  });
});
