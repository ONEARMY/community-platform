import type { SupabaseClient } from '@supabase/supabase-js';
import type { JSONContent } from '@tiptap/core';
import { HTTPException } from 'hono/http-exception';
import Keyv from 'keyv';
import type { Database, ImpactMetric, Json } from 'oa-shared';
import { TenantSettings, UserRole } from 'oa-shared';
import { isProductionEnvironment } from 'src/config/config';
import { logger } from 'src/logger';

const CACHE_TTL_MS = 1000 * 60 * 60;
const MEMBERSHIP_TIERS_ERROR_TTL_MS = 1000 * 30;
const cache = new Keyv<TenantSettings>({ ttl: CACHE_TTL_MS });
const membershipTiersCache = new Keyv<boolean>({ ttl: CACHE_TTL_MS });

export interface TenantSettingsInput {
  colorPrimary?: string;
  colorPrimaryHover?: string;
  colorAccent?: string;
  colorAccentHover?: string;
  colorSecondary?: string | null;
  showImpact?: boolean;
  impactMetrics?: ImpactMetric[];
  newsCtaTitle?: string | null;
  newsCtaBody?: string | null;
  newsCtaImageUrl?: string | null;
  newsCtaHelpLink?: string | null;
  growPhotos?: string[];
  shareMessage?: string | null;
  welcomeEmailFromName?: string | null;
  welcomeEmailSubject?: string | null;
  welcomeEmailContent?: JSONContent | null;
  userExportFields?: string[] | null;
}

export interface WelcomeEmailSettings {
  fromName: string | null;
  subject: string | null;
  content: JSONContent | null;
}

export class TenantSettingsService {
  constructor(
    private client: SupabaseClient<Database>,
    private origin?: string,
  ) {}

  async get(cacheBypass = false): Promise<TenantSettings> {
    const cachedTenantSettings =
      !cacheBypass && isProductionEnvironment() ? await cache.get('tenant-settings') : undefined;

    const [settingsResult, hasMembershipTiers] = await Promise.all([
      cachedTenantSettings ? null : this.fetchSettingsRow(),
      this.getMembershipTiers(cacheBypass),
    ]);
    const data = settingsResult?.error ? null : settingsResult?.data;

    if (cachedTenantSettings) {
      cachedTenantSettings.hasMembershipTiers = hasMembershipTiers;
      return cachedTenantSettings;
    }

    const settings = new TenantSettings({
      siteName: data?.site_name || 'The Community Platform',
      siteNameShort: data?.site_name_short || '',
      siteDescription: data?.site_description || 'The Community Platform',
      siteUrl: data?.site_url || this.origin || 'https://community.preciousplastic.com',
      messageSignOff: data?.message_sign_off || 'One Army',
      emailFrom: data?.email_from || 'hello@onearmy.earth',
      siteImage:
        data?.site_image || 'https://community.preciousplastic.com/assets/img/one-army-logo.png',
      noMessaging: data?.no_messaging || false,
      academyResource: data?.academy_resource ?? undefined,
      libraryHeading: data?.library_heading ?? undefined,
      profileGuidelines: data?.profile_guidelines ?? undefined,
      questionsGuidelines: data?.questions_guidelines ?? undefined,
      supportedModules: data?.supported_modules ?? undefined,
      hiddenModules: data?.hidden_modules ?? undefined,
      colorPrimary: data?.color_primary ?? undefined,
      colorPrimaryHover: data?.color_primary_hover ?? undefined,
      colorAccent: data?.color_accent ?? undefined,
      colorAccentHover: data?.color_accent_hover ?? undefined,
      colorSecondary: data?.color_secondary ?? undefined,
      showImpact: data?.show_impact ?? undefined,
      impactMetrics: (data?.impact_metrics as unknown as ImpactMetric[] | null) ?? [],
      hasMembershipTiers,
      createResearchRoles: this.validateRoles(data),
      createResearchUnavailable: !this.isCreateResearchSettingAvailable(data),
      gaTrackingId: data?.ga_tracking_id ?? undefined,
      membershipTerms: data?.membership_terms ?? undefined,
      pwaIcons: data?.pwa_icons ?? undefined,
      organisationSignupDescriptionHtml: data?.organisation_signup_description ?? undefined,
      organisationActivity: data?.organisation_activity ?? undefined,
      newsCtaTitle: data?.news_cta_title ?? undefined,
      newsCtaBody: data?.news_cta_body ?? undefined,
      newsCtaImageUrl: data?.news_cta_image ?? undefined,
      newsCtaHelpLink: data?.news_cta_help_link ?? undefined,
      growPhotos: data?.grow_photos ?? [],
      shareMessage: data?.share_message ?? undefined,
    });

    cache.set('tenant-settings', settings);

    return settings;
  }

  async update(input: TenantSettingsInput) {
    const { error } = await this.client
      .from('tenant_settings')
      .update({
        color_primary: input.colorPrimary,
        color_primary_hover: input.colorPrimaryHover,
        color_accent: input.colorAccent,
        color_accent_hover: input.colorAccentHover,
        color_secondary: input.colorSecondary,
        show_impact: input.showImpact,
        impact_metrics: input.impactMetrics as unknown as Json | undefined,
        news_cta_title: input.newsCtaTitle,
        news_cta_body: input.newsCtaBody,
        news_cta_image: input.newsCtaImageUrl,
        news_cta_help_link: input.newsCtaHelpLink,
        grow_photos: input.growPhotos,
        share_message: input.shareMessage,
        welcome_email_from_name: input.welcomeEmailFromName,
        welcome_email_subject: input.welcomeEmailSubject,
        welcome_email_content: input.welcomeEmailContent as Json | null | undefined,
        user_export_fields: input.userExportFields,
      })
      .eq('tenant_id', process.env.TENANT_ID!);

    if (error) {
      throw error;
    }

    await cache.delete('tenant-settings');
  }

  async getUserExportFields(): Promise<string[] | null> {
    const { data, error } = await this.client
      .from('tenant_settings')
      .select('user_export_fields')
      .eq('tenant_id', process.env.TENANT_ID!)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data?.user_export_fields ?? null;
  }

  async getWelcomeEmail(): Promise<WelcomeEmailSettings> {
    const { data } = await this.client
      .from('tenant_settings')
      .select('welcome_email_from_name, welcome_email_subject, welcome_email_content')
      .eq('tenant_id', process.env.TENANT_ID!)
      .single();

    return {
      fromName: data?.welcome_email_from_name ?? null,
      subject: data?.welcome_email_subject ?? null,
      content: (data?.welcome_email_content as JSONContent | null) ?? null,
    };
  }

  private async fetchSettingsRow() {
    const { data, error } = await this.client
      .from('tenant_settings')
      .select(
        `site_name,
        site_name_short,
        site_description,
        site_url,
        message_sign_off,
        email_from,
        site_image,
        no_messaging,
        library_heading,
        academy_resource,
        profile_guidelines,
        questions_guidelines,
        supported_modules,
        hidden_modules,
        color_primary,
        color_primary_hover,
        color_accent,
        color_accent_hover,
        color_secondary,
        show_impact,
        impact_metrics,
        create_research_roles,
        ga_tracking_id,
        pwa_icons,
        membership_terms,
        organisation_signup_description,
        organisation_activity,
        news_cta_title,
        news_cta_body,
        news_cta_image,
        news_cta_help_link,
        grow_photos,
        share_message`,
      )
      .eq('tenant_id', process.env.TENANT_ID!)
      .single();

    return { data, error };
  }

  private async getMembershipTiers(cacheBypass: boolean): Promise<boolean> {
    if (!cacheBypass && isProductionEnvironment()) {
      const cached = await membershipTiersCache.get('membership-tiers');
      if (cached !== undefined) {
        return cached;
      }
    }

    const result = await this.checkMembershipTiers();
    const hasMembershipTiers = result ?? false;

    membershipTiersCache.set(
      'membership-tiers',
      hasMembershipTiers,
      result === null ? MEMBERSHIP_TIERS_ERROR_TTL_MS : CACHE_TTL_MS,
    );

    return hasMembershipTiers;
  }

  private async checkMembershipTiers(): Promise<boolean | null> {
    try {
      const { count, error } = await this.client
        .from('stripe_tier_config')
        .select('id', { count: 'exact', head: true });

      if (error) {
        logger.error('Error checking membership tiers:', error);
        return null;
      }

      return (count ?? 0) > 0;
    } catch (error) {
      logger.error('Error checking membership tiers:', error);
      return null;
    }
  }

  async getCreateResearchRoles(): Promise<UserRole[] | undefined> {
    const { data, error } = await this.client
      .from('tenant_settings')
      .select('create_research_roles')
      .eq('tenant_id', process.env.TENANT_ID!)
      .single();

    if (error || !this.isCreateResearchSettingAvailable(data)) {
      if (error) {
        logger.error(error);
      }
      throw new HTTPException(500, {
        message: 'Research creation settings are unavailable',
        res: Response.json(
          { error: 'Research creation settings are unavailable', status: 500 },
          { status: 500 },
        ),
      });
    }

    return this.validateRoles(data);
  }

  private isCreateResearchSettingAvailable(
    data: { create_research_roles?: string[] | null } | null | undefined,
  ): boolean {
    if (!data) {
      return false;
    }

    const roles = data.create_research_roles;
    if (roles === null || (Array.isArray(roles) && roles.length === 0)) {
      return true;
    }

    return (
      Array.isArray(roles) &&
      roles.some((role) => (Object.values(UserRole) as string[]).includes(role))
    );
  }

  private validateRoles(
    data: { create_research_roles?: string[] | null } | null | undefined,
  ): UserRole[] | undefined {
    if (!this.isCreateResearchSettingAvailable(data)) {
      return [UserRole.ADMIN];
    }

    const roles = data?.create_research_roles;
    if (roles == null || roles.length === 0) {
      return undefined;
    }

    return roles.filter((role) =>
      (Object.values(UserRole) as string[]).includes(role),
    ) as UserRole[];
  }
}
