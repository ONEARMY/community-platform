import type { TenantSettings } from 'oa-shared';
import { render } from 'react-email';
import { notificationActionLabels } from 'src/pages/common/labels';
import { describe, expect, it } from 'vitest';
import { InstantNotificationEmail } from './instant-notification-email';
import { type NotificationEmailContext, notificationEmailDetails } from './notification-email-context';

const settings = {
  siteName: 'Precious Plastic',
  siteUrl: 'https://community.example.org',
  siteImage: 'https://community.example.org/logo.png',
} as TenantSettings;

const context: NotificationEmailContext = {
  action: 'comment',
  kind: 'library',
  title: 'Shredder v5',
  author: { id: 1, name: 'Plastic Workshop' },
  actor: { id: 2, name: 'Jasmine', avatar: 'https://community.example.org/avatar.png' },
  cover: 'https://community.example.org/cover.jpg',
  body: 'Have you tried a finer mesh?',
  link: '/redirect?id=10&ct=comments',
  subscription: { type: 'projects', id: 5 },
};
const parent = { author: context.author, body: 'Parent comment.' };

async function renderEmail(source: NotificationEmailContext, recipientId = 1) {
  const details = notificationEmailDetails(source, recipientId);
  const html = await render(<InstantNotificationEmail details={details} settings={settings} userCode="preferences-code" subscriptionCode="scoped-code" />);
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('instant notification email', () => {
  it('adds the subject, author, cover and author-specific reason', async () => {
    const details = notificationEmailDetails(context, 1);
    expect(details.subject).toBe('Jasmine commented on your library item · Shredder v5');
    expect(details.headline).toBe('Jasmine commented on your library item');
    const doc = await renderEmail(context);
    expect(doc.body.textContent).toContain("You get this because you're the author.");
    expect(doc.body.textContent).toContain('Plastic Workshop');
    expect(doc.querySelector('img[src="https://community.example.org/cover.jpg"]')).not.toBeNull();
    expect(doc.querySelector('img[src="https://community.example.org/avatar.png"]')).not.toBeNull();
    expect(doc.querySelector('a[href*="/email-preferences?code=preferences-code"]')?.textContent).toContain(notificationActionLabels.settings);
    expect(doc.body.textContent).toContain('Unsubscribe or update your email preferences.');
    expect(doc.body.textContent).not.toContain('feedback');
  });

  it('uses the follow reason and a scoped link for subscribers who are not the author', async () => {
    const details = notificationEmailDetails(context, 3);
    expect(details.headline).toBe('Jasmine commented on a library item you follow');
    expect(details.preferenceAction).toBe('unfollow');
    const doc = await renderEmail(context, 3);
    const unfollow = doc.querySelector('a[href*="/email-unfollow?code=scoped-code"]');
    expect(unfollow?.textContent).toBe(notificationActionLabels.unfollow);
    expect(doc.body.textContent).not.toContain("you're the author");
  });

  it('shows the parent comment only on replies and preserves the discussion link', async () => {
    const reply = { ...context, action: 'reply' as const, parent };
    const details = notificationEmailDetails(reply, 1);
    expect(details.subject).toBe('Jasmine replied to your comment · Shredder v5');
    const doc = await renderEmail(reply);
    expect(doc.body.textContent).toContain(parent.body);
    expect(doc.body.textContent).toContain(notificationActionLabels.mute);
    expect(doc.querySelector('a[href*="id=10"]')?.textContent?.trim()).toBe('Reply');
    const ordinary = await renderEmail({ ...context, parent });
    expect(ordinary.body.textContent).not.toContain(parent.body);
    expect(notificationEmailDetails(reply, 3).headline).toBe('Jasmine replied to a comment you follow');
  });

  it('omits the cover when no image exists', async () => {
    const doc = await renderEmail({ ...context, kind: 'question', action: 'reply', cover: undefined, parent });
    expect(doc.querySelectorAll('img')).toHaveLength(2);
    expect(doc.body.textContent).toContain('asked by Plastic Workshop');
    expect(doc.querySelector('img[src="https://community.example.org/cover.jpg"]')).toBeNull();
  });

  it('describes research comments and updates with the research and update titles', async () => {
    const research = {
      ...context,
      kind: 'research' as const,
      title: 'Brick press research',
      update: { title: 'New mould', number: 3, total: 5, image: 'https://community.example.org/update.jpg' },
    };
    const comment = await renderEmail(research, 3);
    expect(comment.body.textContent).toContain('Update 3 of 5');
    expect(comment.body.textContent).toContain('New mould');
    expect(comment.querySelector('img[src="https://community.example.org/update.jpg"]')).toBeNull();
    expect(notificationEmailDetails(research, 3).subject).toBe('Jasmine commented on a research update · Brick press research');
    const update = { ...research, action: 'update' as const };
    const doc = await renderEmail(update, 3);
    expect(notificationEmailDetails(update, 3).subject).toBe('Jasmine posted a new research update · Brick press research');
    expect(doc.querySelector('img[src="https://community.example.org/update.jpg"]')).not.toBeNull();
    expect(doc.body.textContent).toContain('Read the update →');
  });

  it('includes the publication date for news comments', async () => {
    const news = { ...context, kind: 'news' as const, title: 'Version 5 is out', posted: '14 Mar' };
    expect(notificationEmailDetails(news, 1).subject).toBe('Jasmine commented on your news post · Version 5 is out');
    const doc = await renderEmail(news);
    expect(doc.body.textContent).toContain('Posted 14 Mar');
  });
});
