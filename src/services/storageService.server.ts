import type { TransformOptions } from '@supabase/storage-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, DBMedia } from 'oa-shared';
import { Image, MediaFile, UserRole } from 'oa-shared';
import sharp from 'sharp';
import { logger } from 'src/logger';
import { isGif, sanitizeFileName } from 'src/utils/storage';

const MAX_SVG_SIZE = 200 * 1024;

export const getMaxDocumentSize = (roles: string[]) =>
  (roles.includes(UserRole.ADMIN) ? 300 : 50) * 1048576;

export const getPendingDocumentPath = (authId: string, uploadId: string) =>
  `pending/${authId}/${uploadId}`;

export class StorageServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  getPublicUrl(image: DBMedia, size?: TransformOptions): Image | null {
    try {
      const { data } = this.client.storage.from(process.env.TENANT_ID as string).getPublicUrl(
        image.path,
        size && !isGif(image.path)
          ? {
              transform: size,
            }
          : undefined,
      );
      return new Image({
        id: image.id,
        publicUrl: data.publicUrl,
      });
    } catch (_) {
      // Skip null images - don't add to result
    }

    return null;
  }

  getPublicUrls(images: DBMedia[], size?: TransformOptions): Image[] {
    const result: Image[] = [];

    for (const x of images || []) {
      try {
        const { data } = this.client.storage.from(process.env.TENANT_ID as string).getPublicUrl(
          x.path,
          size && !isGif(x.path)
            ? {
                transform: size,
              }
            : undefined,
        );

        result.push(
          new Image({
            id: x.id,
            publicUrl: data.publicUrl,
          }),
        );
      } catch (_) {
        // Skip null images - don't add to result
      }
    }

    return result;
  }

  async listImages(path: string): Promise<Image[]> {
    const bucket = process.env.TENANT_ID as string;

    const { data, error } = await this.client.storage
      .from(bucket)
      .list(path, { sortBy: { column: 'name', order: 'asc' } });

    if (!data || error) {
      return [];
    }

    return data
      .filter((item) => item.id) // skip pseudo-folder placeholder entries
      .map((item) => {
        const { data: publicUrlData } = this.client.storage
          .from(bucket)
          .getPublicUrl(`${path}/${item.name}`);

        return new Image({ id: `${path}/${item.name}`, publicUrl: publicUrlData.publicUrl });
      });
  }

  async uploadImage(
    files: File[],
    path: string,
    options: { preserveFileName?: boolean; upsert?: boolean } = {},
  ): Promise<{
    media: DBMedia[];
    errors: string[];
  }> {
    const errors: string[] = [];
    const media: DBMedia[] = [];

    for (const file of files) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Determine format and dimensions
        const sharpOptions = { animated: true, limitInputPixels: 100_000_000 };
        const metadata = await sharp(buffer, sharpOptions).metadata();
        const height = metadata.pageHeight ?? metadata.height;

        // Check if image needs processing
        // Always process JPEG/PNG for WebP conversion
        // Process other formats if: dimensions too large OR file size > 1MB
        // SVG can hold scripts, so it is cleaned instead of processed
        const isSvg = metadata.format === 'svg';
        const isJpegOrPng = metadata.format === 'jpeg' || metadata.format === 'png';
        const needsProcessing =
          !isSvg &&
          (isJpegOrPng ||
            (metadata.width && height && (metadata.width > 2048 || height > 2048)) ||
            buffer.length > 1024 * 1024); // 1MB in bytes

        let finalBuffer: Buffer;
        let finalContentType = file.type;
        const safeFileName = sanitizeFileName(file.name);
        let finalFileName = safeFileName;

        if (isSvg) {
          if (buffer.length > MAX_SVG_SIZE) {
            throw new Error('This SVG is over 200KB. Save it as a PNG and try again.');
          }

          const { sanitizeSvg } = await import('src/utils/sanitizeSvg.server');
          finalBuffer = Buffer.from(sanitizeSvg(buffer.toString('utf8')));
          finalContentType = 'image/svg+xml';
          finalFileName = safeFileName.replace(/(\.[^.]+)?$/, '.svg');
        } else if (needsProcessing) {
          let processedImage = sharp(buffer, sharpOptions).autoOrient();

          // Only resize if dimensions exceed limits
          const needsResize = metadata.width && height && (metadata.width > 2048 || height > 2048);

          if (needsResize) {
            processedImage = processedImage.resize(2048, 2048, {
              fit: 'inside',
              withoutEnlargement: true,
              kernel: 'lanczos3', // High-quality resizing
            });
          }

          switch (metadata.format) {
            case 'jpeg':
              // Convert JPEG to WebP for better compression (25-35% smaller)
              processedImage = processedImage.webp({
                quality: 82, // Slightly higher quality for JPEG conversions
                alphaQuality: 100,
                effort: 6,
                smartSubsample: true,
              });
              finalContentType = 'image/webp';
              // Update filename extension from .jpg/.jpeg to .webp
              finalFileName = safeFileName.replace(/\.(jpg|jpeg)$/i, '.webp');
              break;
            case 'png':
              // Convert PNG to WebP for better compression (25-35% smaller)
              processedImage = processedImage.webp({
                quality: 85, // Slightly higher quality for PNG conversions
                alphaQuality: 100, // Preserve transparency quality
                effort: 6, // Maximum compression effort
                smartSubsample: true,
              });
              finalContentType = 'image/webp';
              // Update filename extension from .png to .webp
              finalFileName = safeFileName.replace(/\.png$/i, '.webp');
              break;
            case 'webp':
              processedImage = processedImage.webp({
                quality: 80, // WebP is efficient, 80 provides excellent quality
                alphaQuality: 100, // Preserve transparency quality
                effort: 6, // Maximum compression effort (0-6)
                smartSubsample: true, // Better quality/size balance
              });
              finalContentType = 'image/webp';
              break;
            case 'gif':
              // Keep GIF format to preserve animations and transparency
              processedImage = processedImage.gif();
              finalContentType = 'image/gif';
              break;
            case 'tiff':
              processedImage = processedImage.tiff({
                compression: 'lzw', // Lossless compression
                quality: 85,
              });
              finalContentType = 'image/tiff';
              break;
            case 'heif':
              processedImage = processedImage.avif({
                quality: 80,
                effort: 6,
              });
              finalContentType = 'image/avif';
              finalFileName = safeFileName.replace(/\.(avif|heic|heif)$/i, '.avif');
              break;
            default:
              // Keep original format for other types (preserves transparency, animations, etc.)
              processedImage = processedImage.toFormat(metadata.format as any);
          }

          const processedBuffer = await processedImage.toBuffer();

          // Use processed version only if it's smaller, otherwise keep original
          if (processedBuffer.length < buffer.length) {
            finalBuffer = processedBuffer;
          } else {
            finalBuffer = buffer;
            finalContentType = file.type; // Keep original content type
            finalFileName = safeFileName; // Keep original filename
          }
        } else {
          // Non-JPEG/PNG image already optimized (dimensions ≤ 2048x2048 and size ≤ 1MB)
          finalBuffer = buffer;
        }

        const storageFileName = options.preserveFileName
          ? finalFileName
          : `${finalFileName.replace(/(\.[^.]+)$/, '')}-${crypto
              .randomUUID()
              .replaceAll('-', '')
              .slice(0, 8)}${finalFileName.match(/\.[^.]+$/)?.[0] || ''}`;

        const result = await this.client.storage
          .from(process.env.TENANT_ID as string)
          .upload(`${path}/${storageFileName}`, finalBuffer, {
            upsert: options.upsert ?? false,
            contentType: finalContentType,
          });

        if (result.data === null) {
          errors.push(file.name + ': ' + result.error?.message);
          continue;
        }

        media.push(result.data);
      } catch (error) {
        errors.push(file.name + ': ' + (error instanceof Error ? error.message : 'Unknown error'));
      }
    }

    return { media, errors };
  }

  async createFileUpload(path: string): Promise<string> {
    const { data, error } = await this.client.storage
      .from(process.env.TENANT_ID + '-documents')
      .createSignedUploadUrl(path);

    if (error) {
      throw error;
    }

    return data.signedUrl;
  }

  async getFileSize(path: string): Promise<number | null> {
    const { data } = await this.client.storage
      .from(process.env.TENANT_ID + '-documents')
      .info(path);

    return data?.size ?? null;
  }

  async moveFile(sourcePath: string, folder: string, name: string): Promise<MediaFile> {
    const bucket = this.client.storage.from(process.env.TENANT_ID + '-documents');

    let fileName = name;
    const lastDotIndex = name.lastIndexOf('.');
    const nameWithoutExt = lastDotIndex > 0 ? name.substring(0, lastDotIndex) : name;
    const extension = lastDotIndex > 0 ? name.substring(lastDotIndex) : '';
    let i = 1;

    while ((await bucket.exists(`${folder}/${fileName}`)).data) {
      fileName = `${nameWithoutExt}-${i}${extension}`;
      i++;
    }

    const moveResult = await bucket.move(sourcePath, `${folder}/${fileName}`);

    if (moveResult.error) {
      throw moveResult.error;
    }

    const { data, error } = await bucket.info(`${folder}/${fileName}`);

    if (error) {
      throw error;
    }

    return new MediaFile({ id: data.id, name: fileName, size: data.size ?? 0 });
  }

  async removeFiles(paths: string[]): Promise<void> {
    await this.client.storage.from(process.env.TENANT_ID + '-documents').remove(paths);
  }

  async removeImages(paths: string[]): Promise<void> {
    await this.client.storage.from(process.env.TENANT_ID as string).remove(paths);
  }

  async getPathDocuments(path: string, mapUrlPrefix: string): Promise<MediaFile[]> {
    const documentsBucket = process.env.TENANT_ID + '-documents';

    const { data, error } = await this.client.storage.from(documentsBucket).list(path);

    if (!data || error) {
      return [];
    }

    return data?.map(
      (x) =>
        new MediaFile({
          id: x.id!,
          name: x.name,
          size: x.metadata?.size || 0,
          url: `${mapUrlPrefix}/${x.id}`,
        }),
    );
  }

  async moveImage(
    sourcePath: string,
    destinationPath: string,
    fileName: string,
  ): Promise<DBMedia | null> {
    const bucket = process.env.TENANT_ID as string;
    const fullDestinationPath = `${destinationPath}/${fileName}`;

    try {
      // Copy the file to the new location
      const { data: copyData, error: copyError } = await this.client.storage
        .from(bucket)
        .copy(sourcePath, fullDestinationPath);

      if (copyError) {
        logger.error('Error copying file:', copyError);
        return null;
      }

      // Delete the original file
      await this.client.storage.from(bucket).remove([sourcePath]);

      return {
        id: fullDestinationPath,
        path: copyData.path,
        fullPath: fullDestinationPath,
      };
    } catch (error) {
      logger.error('Error moving image:', error);
      return null;
    }
  }
}
