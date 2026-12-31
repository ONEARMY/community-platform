import type { SubscribableContentTypes } from 'oa-shared';

export interface EmailAuthor {
  id: number | null;
  name: string;
  avatar?: string;
}

export interface NotificationEmailContext {
  action: 'comment' | 'reply' | 'update';
  kind: 'library' | 'research' | 'question' | 'news';
  title: string;
  author: EmailAuthor;
  cover?: string;
  posted?: string;
  update?: {
    title: string;
    number?: number;
    total?: number;
    image?: string;
  };
  actor: EmailAuthor;
  parent?: { author: EmailAuthor; body: string };
  body: string;
  link: string;
  subscription: { type: SubscribableContentTypes; id: number };
}

export interface NotificationEmailDetails {
  context: NotificationEmailContext;
  headline: string;
  subject: string;
  buttonLabel: string;
  reason: string;
  preferenceAction: 'mute' | 'unfollow' | 'settings';
}

export function notificationEmailDetails(
  context: NotificationEmailContext,
  recipientId: number,
): NotificationEmailDetails {
  const name = context.actor.name;
  const isAuthor = context.author.id === recipientId;
  const isParentAuthor = context.parent?.author.id === recipientId;
  const item = {
    library: 'library item',
    research: 'research update',
    question: 'question',
    news: 'news post',
  }[context.kind];

  let headline: string;
  let subjectHeadline: string;
  let buttonLabel = 'See the full discussion →';
  let reason: string;
  let preferenceAction: NotificationEmailDetails['preferenceAction'];

  if (context.action === 'reply') {
    headline = isParentAuthor
      ? `${name} replied to your comment`
      : `${name} replied to a comment you follow`;
    subjectHeadline = headline;
    buttonLabel = 'Reply';
    reason = isParentAuthor
      ? 'You get this because you commented here.'
      : 'You get this because you follow this thread.';
    preferenceAction = 'mute';
  } else if (context.action === 'update') {
    headline = `${name} posted a new research update`;
    subjectHeadline = headline;
    buttonLabel = 'Read the update →';
    reason = 'You get this because you follow this research.';
    preferenceAction = 'unfollow';
  } else if (context.kind === 'research') {
    subjectHeadline = `${name} commented on a research update`;
    headline = `${subjectHeadline} you follow`;
    reason = 'You get this because you follow this research update.';
    preferenceAction = 'unfollow';
  } else if (isAuthor) {
    headline = `${name} commented on your ${item}`;
    subjectHeadline = headline;
    reason = "You get this because you're the author.";
    preferenceAction = 'settings';
  } else {
    headline = `${name} commented on a ${item} you follow`;
    subjectHeadline = `${name} commented on a ${item}`;
    reason = `You get this because you follow this ${item}.`;
    preferenceAction = 'unfollow';
  }

  return {
    context,
    headline,
    subject: `${subjectHeadline} · ${context.title}`,
    buttonLabel,
    reason,
    preferenceAction,
  };
}
