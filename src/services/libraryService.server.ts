import type { SupabaseClient } from '@supabase/supabase-js';
import {
  AdminProject,
  type Database,
  type DBAdminProject,
  type DBProject,
  type DBProjectStep,
  Image,
  type Moderation,
  Project,
  ProjectStepDTO,
  UserRole,
} from 'oa-shared';
import { IMAGE_SIZES } from 'src/config/imageTransforms';
import { logger } from 'src/logger';
import { CONTENT_STATES, type ContentState, contentStateQuery } from 'src/utils/contentState';
import { escapeFilterValue } from 'src/utils/helpers';
import { ImageServiceServer } from './imageService.server';
import { StorageServiceServer } from './storageService.server';

export class LibraryServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  getBySlug(slug: string) {
    const escapedSlug = escapeFilterValue(slug);
    const escapedArraySlug = escapeFilterValue(escapedSlug);

    return this.client
      .from('projects')
      .select(
        `
        id,
        created_at,
        created_by,
        modified_at,
        published_at,
        title,
        description,
        slug,
        cover_image,
        category:categories(id,name),
        tags,
        total_views,
        is_draft,
        files, 
        file_link, 
        file_download_count,
        time,
        difficulty_level,
        comment_count,
        moderation,
        moderation_feedback,
        author:profiles(id, display_name, username, photo, country, donations_enabled,
          profile_type(id, display_name, name, is_space, image_url, small_image_url),
          badges:profile_badges_relations(
            profile_badges(
              id,
              name,
              display_name,
              image_url,
              action_url
            )
          )
        ),
        steps:project_steps(
          id, 
          created_at, 
          title, 
          description, 
          images, 
          video_url,
          order
        )
     `,
      )
      .or(`slug.eq."${escapedSlug}",previous_slugs.cs."{\\"${escapedArraySlug}\\"}"`)
      .or('deleted.eq.false,deleted.is.null')
      .single();
  }

  async getUserProjects(username: string): Promise<Partial<Project>[]> {
    const imageService = new ImageServiceServer(this.client);
    const { data, error } = await this.client.rpc('get_user_projects', {
      username_param: username,
    });

    if (error) {
      logger.error('Error fetching user projects:', error);
      return [];
    }

    return data?.map((x) => {
      const coverImage = x.cover_image ? imageService.getPublicUrl(x.cover_image) : null;

      return {
        id: x.id,
        commentCount: x.comment_count,
        coverImage,
        title: x.title,
        slug: x.slug,
        usefulCount: x.total_useful,
        totalViews: x.total_views,
        fileDownloadCount: x.total_downloads,
      };
    });
  }

  async getAdminPage(
    page: number,
    pageSize: number,
    {
      moderation,
      states = CONTENT_STATES,
      categoryId = null,
      searchQuery = null,
    }: {
      moderation?: Moderation;
      states?: readonly ContentState[];
      categoryId?: number | null;
      searchQuery?: string | null;
    } = {},
  ) {
    const from = (page - 1) * pageSize;
    let query = this.client.from('projects').select(
      `
        id,
        created_at,
        title,
        slug,
        difficulty_level,
        moderation,
        is_draft,
        published_at,
        comment_count,
        total_views,
        deleted,
        profile:profiles(id, username, display_name),
        category:categories(name),
        steps:project_steps(count),
        remakes(count)
      `,
      { count: 'exact' },
    );

    if (moderation) {
      query = query.eq('moderation', moderation);
    }

    const stateQuery = contentStateQuery(states);
    if (stateQuery) {
      query = query.or(stateQuery);
    }

    if (categoryId !== null) {
      query = query.eq('category', categoryId);
    }

    if (searchQuery) {
      query = query.or(searchQuery);
    }

    const [{ data, count, error }, unfiltered] = await Promise.all([
      query
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .range(from, from + pageSize - 1),
      this.client.from('projects').select('id', { count: 'exact', head: true }),
    ]);

    if (unfiltered.error) {
      throw unfiltered.error;
    }

    if (error?.code === 'PGRST103') {
      return { projects: [], totalCount: 0, unfilteredCount: unfiltered.count ?? 0 };
    }

    if (error) {
      throw error;
    }

    let otherStatesCount = 0;
    if (searchQuery && !count && stateQuery) {
      let otherStates = this.client
        .from('projects')
        .select('id', { count: 'exact', head: true })
        .or(searchQuery);
      if (moderation) {
        otherStates = otherStates.eq('moderation', moderation);
      }
      if (categoryId !== null) {
        otherStates = otherStates.eq('category', categoryId);
      }
      const other = await otherStates;
      if (other.error) {
        throw other.error;
      }
      otherStatesCount = other.count ?? 0;
    }

    return {
      projects: (data as unknown as DBAdminProject[]).map(AdminProject.fromDB),
      totalCount: count ?? 0,
      unfilteredCount: unfiltered.count ?? 0,
      ...(searchQuery ? { otherStatesCount } : {}),
    };
  }

  getProjectPublicMedia(projectDb: DBProject) {
    const allImages: Image[] = [];

    const storage = new StorageServiceServer(this.client);
    if (projectDb.cover_image) {
      const coverImage = storage
        .getPublicUrls([projectDb.cover_image], IMAGE_SIZES.LANDSCAPE)
        ?.at(0);

      if (coverImage) {
        allImages.push(coverImage);
      }
    }

    const stepImages = projectDb.steps?.flatMap((x) => x.images)?.filter((x) => !!x) || [];
    // Deduplicate by id in case the same image is reused across/within steps
    const uniqueStepImages = Array.from(new Map(stepImages.map((img) => [img.id, img])).values());

    const publicStepImages = uniqueStepImages.length
      ? storage.getPublicUrls(uniqueStepImages, IMAGE_SIZES.GALLERY)
      : [];

    return [...allImages, ...publicStepImages.filter((x) => !!x)];
  }

  async isAllowedToEditProject(
    project: DBProject,
    profile: { id: number; username: string | null; roles: string[] | null },
  ) {
    if (profile.id === project.author?.id) {
      return true;
    }

    return profile.roles?.includes(UserRole.ADMIN);
  }

  async isAllowedToEditProjectById(
    id: number,
    profile: { id: number; username: string | null; roles: string[] | null },
  ) {
    const projectResult = await this.client
      .from('projects')
      .select('id,created_by,author:profiles(id,username)')
      .eq('id', id)
      .single();

    const project = projectResult.data as unknown as DBProject | null;

    return !!project && this.isAllowedToEditProject(project, profile);
  }

  async getById(id: number) {
    const result = await this.client
      .from('projects')
      .select('*, category:categories(*)')
      .eq('id', id)
      .single();
    return result.data;
  }

  async getProjectStepIds(id: number): Promise<number[]> {
    const result = await this.client.from('project_steps').select('id').eq('project_id', id);

    return result.data?.map((x) => x.id) as number[];
  }

  async upsertStep(
    projectId: number,
    stepId: number | null,
    values: ProjectStepDTO,
    order: number,
  ) {
    if (stepId) {
      const { data, error } = await this.client
        .from('project_steps')
        .update({
          title: values.title,
          description: values.description,
          project_id: projectId,
          video_url: values.videoUrl,
          images: values.images,
          order,
        })
        .eq('id', stepId)
        .eq('project_id', projectId)
        .select();
      if (error || !data) {
        throw error;
      }
      return data[0] as unknown as DBProjectStep;
    } else {
      const { data, error } = await this.client
        .from('project_steps')
        .insert({
          title: values.title,
          description: values.description,
          project_id: projectId,
          video_url: values.videoUrl,
          images: values.images,
          tenant_id: process.env.TENANT_ID!,
          order,
        })
        .select();
      if (error || !data) {
        throw error;
      }
      return data[0] as unknown as DBProjectStep;
    }
  }

  async deleteStepsById(ids: number[]) {
    await this.client.from('project_steps').delete().in('id', ids);
  }
}
