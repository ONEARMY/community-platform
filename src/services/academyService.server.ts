import type { SupabaseClient } from '@supabase/supabase-js';
import type { JSONContent } from '@tiptap/core';
import type { Database, Json } from 'oa-shared';

export interface AcademyContent {
  title: string;
  content: JSONContent | null;
  updatedAt: string | null;
}

export interface AcademyContentInput {
  title: string;
  content: JSONContent | null;
}

export class AcademyServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async get(): Promise<AcademyContent | null> {
    const { data, error } = await this.client
      .from('academy_content')
      .select('title, content, updated_at')
      .eq('tenant_id', process.env.TENANT_ID!)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      title: data.title,
      content: (data.content as JSONContent | null) ?? null,
      updatedAt: data.updated_at,
    };
  }

  async upsert(input: AcademyContentInput): Promise<void> {
    const { error } = await this.client.from('academy_content').upsert(
      {
        tenant_id: process.env.TENANT_ID!,
        title: input.title,
        content: input.content as Json | null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'tenant_id' },
    );

    if (error) {
      throw error;
    }
  }
}

