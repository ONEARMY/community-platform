import { HTTPException } from 'hono/http-exception';
import type { ContentType, MediaWithPublicUrl } from 'oa-shared';
import { type ActionFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { StorageServiceServer } from 'src/services/storageService.server';
import { methodNotAllowedError, validationError } from 'src/utils/httpException';
import { validateImage } from 'src/utils/storage';

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    const formData = await request.formData();
    const contentType = formData.get('contentType') as ContentType | 'profiles';
    const imageFile = formData.get('imageFile') as File;
    const id = formData.has('id') ? Number(formData.get('id') as string) : null;

    const claims = await client.auth.getClaims();

    if (!claims.data?.claims) {
      return Response.json({}, { headers, status: 401 });
    }

    await validateRequest(request, imageFile);

    const storage = new StorageServiceServer(client);

    const uploadResult = await storage.uploadImage(
      [imageFile],
      `${id ? contentType : 'users'}/${id ?? claims.data.claims.sub}`,
      { withSmallCopy: contentType === 'profiles' },
    );

    if (uploadResult?.errors && uploadResult?.errors.length > 0) {
      throw validationError(uploadResult.errors.join(', '));
    }

    const [publicMedia] = storage.getPublicUrls([uploadResult.media[0]]);

    const image: MediaWithPublicUrl = { ...uploadResult.media[0], ...publicMedia };

    return Response.json({ image }, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error(error);
    return Response.json({}, { headers, status: 500 });
  }
};

async function validateRequest(request: Request, imageFile: File) {
  if (request.method !== 'POST') {
    throw methodNotAllowedError();
  }

  const { error } = validateImage(imageFile);

  if (error) {
    throw validationError(error.message);
  }
}
