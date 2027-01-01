import { HTTPException } from 'hono/http-exception';
import type { ActionFunctionArgs } from 'react-router';
import { sessionContext } from 'src/context';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import {
  getMaxDocumentSize,
  getPendingDocumentPath,
  StorageServiceServer,
} from 'src/services/storageService.server';
import { UploadFolderServiceServer } from 'src/services/uploadFolderService.server';
import {
  methodNotAllowedError,
  notFoundError,
  payloadTooLargeError,
  unauthorizedError,
  validationError,
} from 'src/utils/httpException';
import { sanitizeFileName } from 'src/utils/storage';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const action = async ({ request, context }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    await validateRequest(request);

    const session = context.get(sessionContext);

    if (!session) {
      throw unauthorizedError();
    }

    const body = await request.json();
    const uploadId = body.uploadId as string;
    const contentType = body.contentType as string;
    const id = body.id ? Number(body.id) : null;

    if (!UUID_REGEX.test(uploadId) || !body.fileName) {
      throw validationError('Invalid upload');
    }

    const folder = await new UploadFolderServiceServer(client).getFolder(contentType, id, session);

    const storage = new StorageServiceServer(client);
    const pendingPath = getPendingDocumentPath(session.authId, uploadId);
    const size = await storage.getFileSize(pendingPath);

    if (size === null) {
      throw notFoundError('Upload');
    }

    if (size > getMaxDocumentSize(session.roles)) {
      await storage.removeFiles([pendingPath]);
      throw payloadTooLargeError();
    }

    const document = await storage.moveFile(
      pendingPath,
      folder,
      sanitizeFileName(String(body.fileName)),
    );

    return Response.json({ document }, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error(error);
    return Response.json({}, { headers, status: 500 });
  }
};

async function validateRequest(request: Request) {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }
}
