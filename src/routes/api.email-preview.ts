import type { JSONContent } from '@tiptap/core';
import { HTTPException } from 'hono/http-exception';
import { DBMedia, News, Notification, NotificationDisplay, toContentReach } from 'oa-shared';
import { data, type LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { NewsServiceServer } from 'src/services/newsService.server';
import { NotificationEmailServiceServer } from 'src/services/notificationEmailService.server';
import { TagsServiceServer } from 'src/services/tagsService.server';
import { extractPlainTextFromTiptapJson } from 'src/utils/extractPlainTextFromTiptapJson';
import { getSummaryFromTiptapJson } from 'src/utils/getSummaryFromTiptapJson';
import { methodNotAllowedError, unauthorizedError } from 'src/utils/httpException';

const EMPTY_BODY: JSONContent = {
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text: '[empty]' }] }],
};

const previewBody = (body: FormDataEntryValue | null): JSONContent => {
  const doc: JSONContent | null = body ? JSON.parse(body as string) : null;
  const isEmpty =
    !extractPlainTextFromTiptapJson(doc) &&
    (doc?.content ?? []).every((node) => node.type === 'paragraph');

  return doc && !isEmpty ? doc : EMPTY_BODY;
};

export const action = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);
  const formData = await request.formData();

  const heroImage = formData.has('heroImage')
    ? await new NewsServiceServer(client).getHeroImage(
        JSON.parse(formData.get('heroImage') as string) as DBMedia,
      )
    : null;

  const tagIds = formData.has('tags') ? formData.getAll('tags').map((x) => Number(x)) : [];
  const tags = tagIds.length > 0 ? await new TagsServiceServer(client).getTags(tagIds) : [];

  const title = (formData.get('title') as string) || '[No title]';
  const content = previewBody(formData.get('body'));

  const draftNews = {
    actionType: 'newNews',
    contentType: 'news',
    sourceContentType: 'news',
    title,
    contentId: formData.has('id') ? Number(formData.get('id')) : undefined,
    content: new News({
      id: formData.has('id') ? Number(formData.get('id')) : undefined,
      title,
      body: '',
      content,
      summary: getSummaryFromTiptapJson(content),
      createdAt: new Date(),
      heroImage,
      tags,
    }),
  } as Notification;

  const draftNotificationDisplay = NotificationDisplay.fromNotification(draftNews);

  try {
    const claims = await client.auth.getClaims();

    if (!claims.data?.claims) {
      throw unauthorizedError();
    }

    if (request.method !== 'POST') {
      throw methodNotAllowedError();
    }

    const userProfile = await client
      .from('profiles')
      .select('id,created_at')
      .eq('auth_id', claims.data.claims.sub)
      .single();

    if (!userProfile.data) {
      throw unauthorizedError();
    }

    const preferences = await client
      .from('notifications_preferences')
      .select('content_reach')
      .eq('user_id', userProfile.data.id)
      .maybeSingle();

    await new NotificationEmailServiceServer(client).sendNewsPreview(
      {
        email: claims.data.claims.email!,
        profileId: userProfile.data.id,
        createdAt: userProfile.data.created_at,
        contentReach: toContentReach(preferences.data?.content_reach),
      },
      draftNotificationDisplay,
      new URL(request.url).origin,
    );

    return data({}, { headers, status: 200 });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error(error);

    return Response.json({}, { headers, status: 500 });
  }
};
