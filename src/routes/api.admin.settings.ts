import type { JSONContent } from '@tiptap/core';
import { HTTPException } from 'hono/http-exception';
import type { ImpactMetric } from 'oa-shared';
import { UserRole } from 'oa-shared';
import type { ActionFunctionArgs, MiddlewareFunction } from 'react-router';
import { MAX_GROW_PHOTOS } from 'src/config/growPhotos';
import { logger } from 'src/logger';
import { requireRoleApi } from 'src/middleware/requireRole.server';
import { sessionMiddleware } from 'src/middleware/session.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { TenantSettingsService } from 'src/services/tenantSettingsService.server';
import { extractPlainTextFromTiptapJson } from 'src/utils/extractPlainTextFromTiptapJson';
import { methodNotAllowedError, validationError } from 'src/utils/httpException';

export const middleware: MiddlewareFunction<Response>[] = [
  sessionMiddleware,
  requireRoleApi(UserRole.ADMIN),
];

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const METRIC_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const METRIC_TOTALS = ['sum', 'latest'];
const FIELD_KEY = /^[a-z0-9_.-]+$/;
const MAX_EXPORT_FIELDS = 500;

const toText = (value: unknown) =>
  value === undefined ? undefined : (value as string)?.trim() || null;

const toColor = (value: unknown, field: string) => {
  const color = toText(value);

  if (color && !HEX_COLOR.test(color)) {
    throw validationError('Use a hex colour, like #fff0b4', field);
  }

  return color;
};

const toRequiredColor = (value: unknown, field: string) => {
  const color = toColor(value, field);

  if (color === null) {
    throw validationError('Colour is required', field);
  }

  return color;
};

const toUrl = (value: unknown, field: string) => {
  const url = toText(value);

  if (url && !/^https?:\/\//.test(url)) {
    throw validationError('Use a full image URL', field);
  }

  return url;
};

const toLink = (value: unknown, field: string) => {
  const link = toText(value);

  if (link && !/^(https?:\/\/|\/(?!\/))/.test(link)) {
    throw validationError('Use a full URL or a path starting with /', field);
  }

  return link;
};

const toTiptapDoc = (value: unknown, field: string) => {
  if (value === undefined || value === null) {
    return value;
  }

  if (typeof value !== 'object' || (value as JSONContent).type !== 'doc') {
    throw validationError('Invalid content', field);
  }

  return extractPlainTextFromTiptapJson(value as JSONContent) ? (value as JSONContent) : null;
};

const toBoolean = (value: unknown, field: string) => {
  if (value !== undefined && typeof value !== 'boolean') {
    throw validationError('Use true or false', field);
  }

  return value as boolean | undefined;
};

const toGrowPhotos = (value: unknown) => {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value) || value.length > MAX_GROW_PHOTOS) {
    throw validationError(`Choose up to ${MAX_GROW_PHOTOS} photos`, 'growPhotos');
  }

  return value.map((photo) => {
    const url = typeof photo === 'string' ? toUrl(photo, 'growPhotos') : null;

    if (!url) {
      throw validationError('Use a full image URL', 'growPhotos');
    }

    return url;
  });
};

const toMetricText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const toImpactMetrics = (value: unknown): ImpactMetric[] | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (!Array.isArray(value)) {
    throw validationError('Invalid impact metrics', 'impactMetrics');
  }

  const ids = new Set<string>();

  return value.map((metric) => {
    const id = toMetricText(metric?.id);
    const label = toMetricText(metric?.label);
    const question = toMetricText(metric?.question);
    const unit = toMetricText(metric?.unit);

    if (!METRIC_ID.test(id) || ids.has(id)) {
      throw validationError('Each metric needs a unique ID', 'impactMetrics');
    }
    if (!label || !question) {
      throw validationError('Each metric needs a label and a question', 'impactMetrics');
    }
    if (!METRIC_TOTALS.includes(metric.total)) {
      throw validationError('Choose how to add up the years', 'impactMetrics');
    }

    ids.add(id);

    const archived = metric.archived === true || undefined;

    return {
      id,
      label,
      question,
      unit: unit || undefined,
      total: metric.total,
      iconUrl: toUrl(metric.iconUrl, 'impactMetrics') || undefined,
      highlight: (metric.highlight === true && !archived) || undefined,
      archived,
    };
  });
};

const toExportFields = (value: unknown) => {
  if (value === undefined) {
    return undefined;
  }

  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > MAX_EXPORT_FIELDS ||
    !value.every((key) => typeof key === 'string' && FIELD_KEY.test(key))
  ) {
    throw validationError('Choose at least one field for the standard export', 'userExportFields');
  }

  return [...new Set(value as string[])];
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  try {
    if (request.method !== 'PUT') {
      throw methodNotAllowedError();
    }

    const body = await request.json();
    const welcomeEmailSubject = toText(body.welcomeEmailSubject);
    const welcomeEmailContent = toTiptapDoc(body.welcomeEmailContent, 'welcomeEmailContent');

    if (welcomeEmailContent && !welcomeEmailSubject) {
      throw validationError('Subject is required', 'welcomeEmailSubject');
    }

    await new TenantSettingsService(client).update({
      colorPrimary: toRequiredColor(body.colorPrimary, 'colorPrimary'),
      colorPrimaryHover: toRequiredColor(body.colorPrimaryHover, 'colorPrimaryHover'),
      colorAccent: toRequiredColor(body.colorAccent, 'colorAccent'),
      colorAccentHover: toRequiredColor(body.colorAccentHover, 'colorAccentHover'),
      colorSecondary: toColor(body.colorSecondary, 'colorSecondary'),
      showImpact: toBoolean(body.showImpact, 'showImpact'),
      impactMetrics: toImpactMetrics(body.impactMetrics),
      newsCtaTitle: toText(body.newsCtaTitle),
      newsCtaBody: toText(body.newsCtaBody),
      newsCtaImageUrl: toUrl(body.newsCtaImageUrl, 'newsCtaImageUrl'),
      newsCtaHelpLink: toLink(body.newsCtaHelpLink, 'newsCtaHelpLink'),
      growPhotos: toGrowPhotos(body.growPhotos),
      shareMessage: toText(body.shareMessage),
      welcomeEmailFromName: toText(body.welcomeEmailFromName),
      welcomeEmailSubject,
      welcomeEmailContent,
      userExportFields: toExportFields(body.userExportFields),
    });

    return Response.json({}, { headers });
  } catch (error) {
    if (error instanceof HTTPException) {
      return error.getResponse();
    }

    logger.error('Error saving settings:', error);
    return Response.json({ error: 'Error saving settings' }, { status: 500, headers });
  }
};
