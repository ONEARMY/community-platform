import type { SupabaseClient } from '@supabase/supabase-js';
import Keyv from 'keyv';
import type { ContentType, Database } from 'oa-shared';
import { Category } from 'oa-shared';

export const categoriesCache = new Keyv<Category[]>({ ttl: 3600000 }); // ttl: 60 minutes

export interface CategoryInput {
  name: string;
  type: ContentType;
  description: string | null;
  imageUrl: string | null;
}

export class CategoryServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getOptions(type: ContentType) {
    const { data, error } = await this.client
      .from('categories')
      .select('id, name')
      .eq('type', type)
      .order('name');

    if (error) {
      throw error;
    }

    return data;
  }

  async create(data: CategoryInput) {
    const result = await this.client
      .from('categories')
      .insert({
        name: data.name,
        type: data.type,
        description: data.description,
        image_url: data.imageUrl,
        tenant_id: process.env.TENANT_ID!,
      })
      .select()
      .single();

    if (result.error || !result.data) {
      throw result.error;
    }

    await categoriesCache.delete('categories');

    return Category.fromDB(result.data);
  }

  async update(id: number, data: CategoryInput) {
    const result = await this.client
      .from('categories')
      .update({
        name: data.name,
        type: data.type,
        description: data.description,
        image_url: data.imageUrl,
      })
      .eq('id', id)
      .select()
      .single();

    if (result.error || !result.data) {
      throw result.error;
    }

    await categoriesCache.delete('categories');

    return Category.fromDB(result.data);
  }

  async delete(id: number) {
    const result = await this.client.from('categories').delete().eq('id', id);

    if (result.error) {
      throw result.error;
    }

    await categoriesCache.delete('categories');
  }
}
