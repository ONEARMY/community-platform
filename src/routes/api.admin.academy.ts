import type { JSONContent } from '@tiptap/core';
import { HTTPException } from 'hono/http-exception';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { extractPlainTextFromTiptapJson } from 'src/utils/extractPlainTextFromTiptapJson';
import { methodNotAllowedError, validationError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

const hasMediaNode = (node: JSONContent): boolean => {
  if (
    node.type === 'image' &&
    typeof node.attrs?.src === 'string' &&
    node.attrs.src.trim() !== ''
  ) {
    return true;
  }

  if (
    node.type === 'youtube' &&
    typeof node.attrs?.videoId === 'string' &&
    node.attrs.videoId.trim() !== ''
  ) {
    return true;
  }

  return Boolean(node.content?.some(hasMediaNode));
};

const toTiptapDoc = (value: unknown, field: string): JSONContent => {
  if (value === undefined || value === null) {
    throw validationError('Content is required', field);
  }

  if (typeof value !== 'object' || (value as JSONContent).type !== 'doc') {
    throw validationError('Invalid content', field);
  }

  const doc = value as JSONContent;
  const hasText = Boolean(extractPlainTextFromTiptapJson(doc));

  if (!hasText && !hasMediaNode(doc)) {
    throw validationError('Content is required', field);
  }

  return doc;
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'PUT') {
      throw methodNotAllowedError();
    }

    const body = await request.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';

    if (!title) {
      throw validationError('Title is required', 'title');
    }

    const content = toTiptapDoc(body.content, 'content');

    await new AcademyServiceServer(client).upsert({ title, content });

    return Response.json({ ok: true }, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error saving Academy content:', error);
    return Response.json({ error: 'Error saving Academy content' }, { status: 500, headers });
  }
};
