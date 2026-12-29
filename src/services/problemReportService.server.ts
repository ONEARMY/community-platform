import type { SupabaseClient } from '@supabase/supabase-js';
import { type Database, UserRole } from 'oa-shared';
import { logger } from 'src/logger';
import { reportReasonLabels } from 'src/pages/Feedback/labels';
import { isEveryValue } from 'src/utils/contentState';
import { validationError } from 'src/utils/httpException';
import { getSiteUrl } from 'src/utils/redirect.server';
import { discordServiceServer } from './discordService.server';
import {
  REPORT_REASONS,
  type ReportReason,
  type ReportState,
  SCREENSHOT_EXTENSIONS,
} from './problemReports';
import { StorageServiceServer } from './storageService.server';
import { TenantSettingsService } from './tenantSettingsService.server';

const REPORT_FIELDS =
  'id, created_at, email, reason, page, details, screenshots, closed_at, assignee_id, profile:profiles!profile_id(username, display_name), assignee:profiles!assignee_id(username, display_name)';
const SCREENSHOT_URL_SECONDS = 3600;
const EXCERPT_LENGTH = 200;

export interface NewProblemReport {
  email: string;
  reason: ReportReason;
  page: string;
  details: string;
  profileId: number | null;
}

export interface ReportFilters {
  states: ReportState[];
  reasons: ReportReason[];
}

export type ReportChange = { isClosed: boolean } | { assigneeId: number | null };

const toDBChange = (change: ReportChange) =>
  'isClosed' in change
    ? { closed_at: change.isClosed ? new Date().toISOString() : null }
    : { assignee_id: change.assigneeId };

const getBucket = () => `${process.env.TENANT_ID}-documents`;

const toExcerpt = (details: string) => {
  const text = details.replaceAll('`', "'").replace(/\s+/g, ' ').trim();

  return text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH)}…` : text;
};

export class ProblemReportServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async create(report: NewProblemReport, files: File[]) {
    const storage = new StorageServiceServer(this.client);
    const screenshots = await this.uploadScreenshots(storage, files);

    const { data, error } = await this.client
      .from('problem_reports')
      .insert({
        email: report.email,
        reason: report.reason,
        page: report.page,
        details: report.details,
        profile_id: report.profileId,
        screenshots,
        tenant_id: process.env.TENANT_ID!,
      })
      .select('id')
      .single();

    if (error) {
      await this.removeScreenshots(storage, screenshots);
      throw error;
    }

    return data.id;
  }

  async notifyTeam(id: number, { reason, details }: NewProblemReport) {
    try {
      const webhookUrl = process.env.DISCORD_REPORTS_WEBHOOK_URL;

      if (!webhookUrl) {
        return;
      }

      const [{ siteName }, reportUrl] = await Promise.all([
        new TenantSettingsService(this.client).get(),
        getSiteUrl(this.client, `/admin/reports?report=${id}`),
      ]);

      await discordServiceServer.postWebhookRequest(
        `🛠️ New report on ${siteName}: ${reportReasonLabels[reason]}\n\`\`\`${toExcerpt(details)}\`\`\`\n<${reportUrl}>`,
        webhookUrl,
      );
    } catch (error) {
      logger.error(error);
    }
  }

  async getPage(page: number, pageSize: number, { states, reasons }: ReportFilters) {
    const from = (page - 1) * pageSize;
    let query = this.client
      .from('problem_reports')
      .select(REPORT_FIELDS, { count: 'exact' })
      .eq('tenant_id', process.env.TENANT_ID!);

    if (!states.includes('closed')) {
      query = query.is('closed_at', null);
    }

    if (!states.includes('open')) {
      query = query.not('closed_at', 'is', null);
    }

    if (!isEveryValue(reasons, REPORT_REASONS)) {
      query = query.in('reason', reasons);
    }

    return await query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(from, from + pageSize - 1);
  }

  async getCounts() {
    const count = () =>
      this.client
        .from('problem_reports')
        .select('id', { count: 'exact', head: true })
        .eq('tenant_id', process.env.TENANT_ID!);
    const [all, open] = await Promise.all([count(), count().is('closed_at', null)]);

    if (all.error || open.error) {
      throw all.error || open.error;
    }

    return { all: all.count ?? 0, open: open.count ?? 0 };
  }

  async update(id: number, change: ReportChange) {
    const { data, error } = await this.client
      .from('problem_reports')
      .update(toDBChange(change))
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data !== null;
  }

  async getById(id: number) {
    const { data, error } = await this.client
      .from('problem_reports')
      .select(REPORT_FIELDS)
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data;
  }

  async getAdmins() {
    const { data, error } = await this.client
      .from('profiles')
      .select('id, username, display_name')
      .eq('tenant_id', process.env.TENANT_ID!)
      .contains('roles', [UserRole.ADMIN])
      .order('display_name');

    if (error) {
      throw error;
    }

    return data;
  }

  async getNotes(reportId: number) {
    const { data, error } = await this.client
      .from('problem_report_notes')
      .select('id, created_at, text, author:profiles(username, display_name)')
      .eq('tenant_id', process.env.TENANT_ID!)
      .eq('report_id', reportId)
      .order('id');

    if (error) {
      throw error;
    }

    return data;
  }

  async addNote(reportId: number, profileId: number, text: string) {
    const { error } = await this.client.from('problem_report_notes').insert({
      report_id: reportId,
      profile_id: profileId,
      text,
      tenant_id: process.env.TENANT_ID!,
    });

    if (error) {
      throw error;
    }
  }

  async getScreenshotUrls(paths: string[]) {
    if (paths.length === 0) {
      return [];
    }

    const { data, error } = await this.client.storage
      .from(getBucket())
      .createSignedUrls(paths, SCREENSHOT_URL_SECONDS);

    if (error) {
      throw error;
    }

    return data.flatMap(({ signedUrl }) => signedUrl || []);
  }

  private async uploadScreenshots(storage: StorageServiceServer, files: File[]) {
    const screenshots = files.map(
      (file, index) =>
        new File([file], `screenshot-${index + 1}.${SCREENSHOT_EXTENSIONS[file.type]}`, {
          type: file.type,
        }),
    );
    const { media, errors } = await storage.uploadImage(
      screenshots,
      `problem-reports/${crypto.randomUUID()}`,
      { bucket: getBucket(), preserveFileName: true },
    );
    const paths = media.map(({ path }) => path);

    if (errors.length > 0) {
      logger.warn('Report screenshots failed to upload', errors);
      await this.removeScreenshots(storage, paths);
      throw validationError(
        "We couldn't upload your screenshots. Try other images, or send your report without them.",
        'screenshots',
      );
    }

    return paths;
  }

  private async removeScreenshots(storage: StorageServiceServer, paths: string[]) {
    if (paths.length > 0) {
      await storage.removeFiles(paths);
    }
  }
}
