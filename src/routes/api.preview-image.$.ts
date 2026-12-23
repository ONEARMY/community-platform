import type { LoaderFunctionArgs } from 'react-router';
import { logger } from 'src/logger';
import { createPreviewImage, getPublicFileUrl } from 'src/services/previewImageService.server';

export async function loader({ request, params }: LoaderFunctionArgs) {
  const fileUrl = params['*'] ? getPublicFileUrl(params['*']) : null;

  if (!fileUrl) {
    return new Response('Image not found', { status: 404 });
  }

  const fit = new URL(request.url).searchParams.get('fit') === 'contain' ? 'contain' : 'cover';

  try {
    const file = await fetch(fileUrl);

    if (!file.ok) {
      return new Response('Image not found', { status: 404 });
    }

    const image = await createPreviewImage(new Uint8Array(await file.arrayBuffer()), fit);

    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(image.length),
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    logger.error('Error creating preview image:', error);
    return new Response('Failed to create preview image', { status: 500 });
  }
}
